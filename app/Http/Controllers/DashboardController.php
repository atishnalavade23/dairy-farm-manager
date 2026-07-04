<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\MilkRecord;
use App\Models\Expense;
use App\Models\FoodLog;
use App\Models\DungRecord;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        // 1. Core Summary Stats
        $cowsCount = Animal::where('type', 'cow')->where('status', 'active')->count();
        $buffaloCount = Animal::where('type', 'buffalo')->where('status', 'active')->count();
        $calvesCount = Animal::where('type', 'calf')->where('status', 'active')->count();
        $totalAnimals = $cowsCount + $buffaloCount + $calvesCount;

        // Today's Milk
        $today = Carbon::today()->format('Y-m-d');
        $yesterday = Carbon::yesterday()->format('Y-m-d');

        $todayMilk = MilkRecord::whereDate('date', $today)->sum('quantity');
        $yesterdayMilk = MilkRecord::whereDate('date', $yesterday)->sum('quantity');
        
        $milkTrendPercent = 0;
        if ($yesterdayMilk > 0) {
            $milkTrendPercent = round((($todayMilk - $yesterdayMilk) / $yesterdayMilk) * 100, 1);
        }

        // Today's Expenses (including food cost)
        $todayExpenseAmount = Expense::whereDate('date', $today)->sum('amount');
        $todayFoodCost = FoodLog::whereDate('date', $today)->sum('cost');
        $totalTodayExpenses = $todayExpenseAmount + $todayFoodCost;

        // Today's Dung Revenue
        $todayDungRevenue = DungRecord::whereDate('date', $today)->sum('revenue');
        $todayDungCollected = DungRecord::whereDate('date', $today)->sum('quantity_kg');

        // 2. Milk Production Chart Data (Last 15 Days)
        $milkChartData = MilkRecord::select(
                'date',
                DB::raw("SUM(CASE WHEN session = 'morning' THEN quantity ELSE 0 END) as morning"),
                DB::raw("SUM(CASE WHEN session = 'evening' THEN quantity ELSE 0 END) as evening"),
                DB::raw("SUM(quantity) as total")
            )
            ->whereDate('date', '>=', Carbon::now()->subDays(15)->format('Y-m-d'))
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function ($record) {
                return [
                    'date' => Carbon::parse($record->date)->format('M d'),
                    'Morning' => (float)$record->morning,
                    'Evening' => (float)$record->evening,
                    'Total' => (float)$record->total,
                ];
            });

        // 3. Expenses vs Revenues Chart Data (Last 15 Days)
        // Group food cost + direct expenses by date, and dung sales as revenue
        $financialChartData = [];
        $startDate = Carbon::now()->subDays(15);
        $endDate = Carbon::now();

        for ($date = clone $startDate; $date->lte($endDate); $date->addDay()) {
            $formattedDate = $date->format('Y-m-d');
            
            $directExpense = Expense::whereDate('date', $formattedDate)->sum('amount');
            $foodExpense = FoodLog::whereDate('date', $formattedDate)->sum('cost');
            $totalExpense = $directExpense + $foodExpense;

            $dungRev = DungRecord::whereDate('date', $formattedDate)->sum('revenue');

            $financialChartData[] = [
                'date' => $date->format('M d'),
                'Expenses' => (float)$totalExpense,
                'Revenue' => (float)$dungRev,
                'Net' => (float)($dungRev - $totalExpense),
            ];
        }

        // 4. Expense Categories breakdown (pie chart)
        $expenseCategories = Expense::select('category', DB::raw('SUM(amount) as total'))
            ->whereDate('date', '>=', Carbon::now()->subDays(30)->format('Y-m-d'))
            ->groupBy('category')
            ->get()
            ->pluck('total', 'category')
            ->toArray();
        
        // Add food cost as its own category from food_logs
        $foodCostSum = FoodLog::whereDate('date', '>=', Carbon::now()->subDays(30)->format('Y-m-d'))->sum('cost');
        if ($foodCostSum > 0) {
            $expenseCategories['feed'] = ($expenseCategories['feed'] ?? 0) + $foodCostSum;
        }

        $formattedExpensesPie = [];
        $colorPalette = ['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];
        $i = 0;
        foreach ($expenseCategories as $category => $amount) {
            $formattedExpensesPie[] = [
                'name' => ucfirst($category === 'feed' ? 'Feed/Fodder' : $category),
                'value' => (float)$amount,
                'color' => $colorPalette[$i % count($colorPalette)],
            ];
            $i++;
        }

        // 5. Dung distribution (pie chart)
        $dungDistribution = DungRecord::select('usage', DB::raw('SUM(quantity_kg) as total'))
            ->whereDate('date', '>=', Carbon::now()->subDays(30)->format('Y-m-d'))
            ->groupBy('usage')
            ->get()
            ->map(function ($record) {
                $colors = [
                    'sold' => '#10B981',
                    'biogas' => '#3B82F6',
                    'manure' => '#F59E0B',
                    'stored' => '#6B7280'
                ];
                return [
                    'name' => ucfirst($record->usage),
                    'value' => (float)$record->total,
                    'color' => $colors[$record->usage] ?? '#6B7280',
                ];
            });

        // 6. Food Consumption (Last 7 Days)
        $foodChartData = FoodLog::select('date', 'food_type', 'quantity_kg')
            ->whereDate('date', '>=', Carbon::now()->subDays(7)->format('Y-m-d'))
            ->get()
            ->groupBy('date')
            ->map(function ($logs, $dateStr) {
                $data = ['date' => Carbon::parse($dateStr)->format('M d')];
                foreach ($logs as $log) {
                    $data[$log->food_type] = (float)$log->quantity_kg;
                }
                return $data;
            })
            ->values();

        // 7. Recent Milk Submissions
        $recentMilkLogs = MilkRecord::with('animal')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'tag_number' => $log->animal ? $log->animal->tag_number : 'General',
                    'type' => $log->animal ? $log->animal->type : 'cow',
                    'session' => ucfirst($log->session),
                    'quantity' => $log->quantity,
                    'time' => $log->created_at->diffForHumans(),
                ];
            });

        return Inertia::render('Dashboard', [
            'stats' => [
                'total_animals' => $totalAnimals,
                'cows' => $cowsCount,
                'buffalo' => $buffaloCount,
                'calves' => $calvesCount,
                'today_milk' => round($todayMilk, 1),
                'milk_trend_percent' => $milkTrendPercent,
                'today_expenses' => round($totalTodayExpenses, 2),
                'today_dung' => round($todayDungCollected, 1),
                'today_dung_revenue' => round($todayDungRevenue, 2),
            ],
            'charts' => [
                'milk_production' => $milkChartData,
                'financials' => $financialChartData,
                'expenses_pie' => $formattedExpensesPie,
                'dung_pie' => $dungDistribution,
                'food_consumption' => $foodChartData,
            ],
            'recent_milk_logs' => $recentMilkLogs,
        ]);
    }
}
