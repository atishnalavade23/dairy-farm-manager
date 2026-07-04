<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\FoodLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ExpenseController extends Controller
{
    public function index(Request $request)
    {
        $query = Expense::query();

        // Filters
        $startDate = $request->filled('start_date') ? $request->start_date : Carbon::now()->subDays(30)->format('Y-m-d');
        $endDate = $request->filled('end_date') ? $request->end_date : Carbon::now()->format('Y-m-d');
        $query->whereDate('date', '>=', $startDate)
              ->whereDate('date', '<=', $endDate);

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('search')) {
            $query->where('description', 'like', "%{$request->search}%");
        }

        $expenses = $query->orderBy('date', 'desc')->get();

        // Calculate statistics
        $directExpenseSum = $expenses->sum('amount');
        // Get food cost in the same window
        $foodCostSum = FoodLog::whereDate('date', '>=', $startDate)
                              ->whereDate('date', '<=', $endDate)
                              ->sum('cost');
        
        $totalExpenses = $directExpenseSum + $foodCostSum;

        // Group by category for charts (combining direct expenses + feed/food cost)
        $categoriesBreakdown = Expense::select('category', DB::raw('SUM(amount) as total'))
            ->whereDate('date', '>=', $startDate)
            ->whereDate('date', '<=', $endDate)
            ->groupBy('category')
            ->get()
            ->pluck('total', 'category')
            ->toArray();

        if ($foodCostSum > 0) {
            $categoriesBreakdown['feed'] = ($categoriesBreakdown['feed'] ?? 0) + $foodCostSum;
        }

        $chartData = [];
        $colors = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];
        $idx = 0;
        foreach ($categoriesBreakdown as $cat => $amount) {
            $chartData[] = [
                'name' => ucfirst($cat),
                'value' => (float)$amount,
                'color' => $colors[$idx % count($colors)]
            ];
            $idx++;
        }

        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,
            'stats' => [
                'direct_expenses' => round($directExpenseSum, 2),
                'feed_expenses' => round($foodCostSum, 2),
                'total_expenses' => round($totalExpenses, 2),
            ],
            'chartData' => $chartData,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'category' => $request->category,
                'search' => $request->search,
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'category' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'required|string|max:255',
            'notes' => 'nullable|string',
        ]);

        Expense::create($validated);

        return redirect()->back()->with('success', 'Expense logged successfully.');
    }

    public function update(Request $request, Expense $expense)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'category' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'required|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $expense->update($validated);

        return redirect()->back()->with('success', 'Expense updated successfully.');
    }

    public function destroy(Expense $expense)
    {
        $expense->delete();
        return redirect()->back()->with('success', 'Expense entry deleted successfully.');
    }
}
