<?php

namespace App\Http\Controllers;

use App\Models\FoodLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class FoodLogController extends Controller
{
    public function index(Request $request)
    {
        $query = FoodLog::query();

        // Filters
        $startDate = $request->filled('start_date') ? $request->start_date : Carbon::now()->subDays(15)->format('Y-m-d');
        $endDate = $request->filled('end_date') ? $request->end_date : Carbon::now()->format('Y-m-d');
        
        $query->whereDate('date', '>=', $startDate)
              ->whereDate('date', '<=', $endDate);

        if ($request->filled('food_type')) {
            $query->where('food_type', $request->food_type);
        }

        $logs = $query->orderBy('date', 'desc')->get();

        // Summary Statistics
        $totalKg = $logs->sum('quantity_kg');
        $totalCost = $logs->sum('cost');

        // Food usage by type (for Pie Chart)
        $byType = FoodLog::select('food_type', DB::raw('SUM(quantity_kg) as total_qty'), DB::raw('SUM(cost) as total_cost'))
            ->whereDate('date', '>=', $startDate)
            ->whereDate('date', '<=', $endDate)
            ->groupBy('food_type')
            ->get();

        $pieChartData = $byType->map(function ($record, $idx) {
            $colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];
            return [
                'name' => $record->food_type,
                'value' => (float)$record->total_qty,
                'cost' => (float)$record->total_cost,
                'color' => $colors[$idx % count($colors)]
            ];
        });

        // Daily stacked chart data (grouped by date)
        $dailyFoodData = FoodLog::select('date', 'food_type', 'quantity_kg')
            ->whereDate('date', '>=', $startDate)
            ->whereDate('date', '<=', $endDate)
            ->orderBy('date')
            ->get()
            ->groupBy('date')
            ->map(function ($dayLogs, $dateStr) {
                $item = ['date' => Carbon::parse($dateStr)->format('M d')];
                foreach ($dayLogs as $log) {
                    $item[$log->food_type] = (float)$log->quantity_kg;
                }
                return $item;
            })
            ->values();

        return Inertia::render('Food/Index', [
            'logs' => $logs,
            'stats' => [
                'total_quantity_kg' => round($totalKg, 1),
                'total_cost' => round($totalCost, 2),
            ],
            'pieChartData' => $pieChartData,
            'dailyFoodData' => $dailyFoodData,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'food_type' => $request->food_type,
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'food_type' => 'required|string|max:255',
            'quantity_kg' => 'required|numeric|min:0.1',
            'cost' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        FoodLog::create($validated);

        return redirect()->back()->with('success', 'Food log saved successfully.');
    }

    public function update(Request $request, FoodLog $foodLog)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'food_type' => 'required|string|max:255',
            'quantity_kg' => 'required|numeric|min:0.1',
            'cost' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $foodLog->update($validated);

        return redirect()->back()->with('success', 'Food log updated successfully.');
    }

    public function destroy(FoodLog $foodLog)
    {
        $foodLog->delete();
        return redirect()->back()->with('success', 'Food log deleted successfully.');
    }
}
