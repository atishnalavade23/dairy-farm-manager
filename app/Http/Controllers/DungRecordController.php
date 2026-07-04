<?php

namespace App\Http\Controllers;

use App\Models\DungRecord;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DungRecordController extends Controller
{
    public function index(Request $request)
    {
        $query = DungRecord::query();

        // Filters
        $startDate = $request->filled('start_date') ? $request->start_date : Carbon::now()->subDays(15)->format('Y-m-d');
        $endDate = $request->filled('end_date') ? $request->end_date : Carbon::now()->format('Y-m-d');
        
        $query->whereDate('date', '>=', $startDate)
              ->whereDate('date', '<=', $endDate);

        if ($request->filled('usage')) {
            $query->where('usage', $request->usage);
        }

        $records = $query->orderBy('date', 'desc')->get();

        // Summary Statistics
        $totalKg = $records->sum('quantity_kg');
        $totalRevenue = $records->sum('revenue');

        // Usage breakdown for Pie Chart
        $usageData = DungRecord::select('usage', DB::raw('SUM(quantity_kg) as total_qty'), DB::raw('SUM(revenue) as total_rev'))
            ->whereDate('date', '>=', $startDate)
            ->whereDate('date', '<=', $endDate)
            ->groupBy('usage')
            ->get();

        $colors = [
            'sold' => '#10B981',
            'biogas' => '#3B82F6',
            'manure' => '#F59E0B',
            'stored' => '#6B7280'
        ];

        $pieChartData = $usageData->map(function ($record) use ($colors) {
            return [
                'name' => ucfirst($record->usage),
                'value' => (float)$record->total_qty,
                'revenue' => (float)$record->total_rev,
                'color' => $colors[$record->usage] ?? '#6B7280'
            ];
        });

        // Daily trend data (collection vs revenue)
        $dailyTrend = DungRecord::select('date', DB::raw('SUM(quantity_kg) as collected'), DB::raw('SUM(revenue) as revenue'))
            ->whereDate('date', '>=', $startDate)
            ->whereDate('date', '<=', $endDate)
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function ($record) {
                return [
                    'date' => Carbon::parse($record->date)->format('M d'),
                    'Collected (kg)' => (float)$record->collected,
                    'Revenue (Rs)' => (float)$record->revenue
                ];
            });

        return Inertia::render('Dung/Index', [
            'records' => $records,
            'stats' => [
                'total_collected_kg' => round($totalKg, 1),
                'total_revenue' => round($totalRevenue, 2),
            ],
            'pieChartData' => $pieChartData,
            'dailyTrend' => $dailyTrend,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'usage' => $request->usage,
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'quantity_kg' => 'required|numeric|min:0.1',
            'usage' => 'required|in:sold,biogas,manure,stored',
            'revenue' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        // If usage is not sold, revenue must be 0
        if ($validated['usage'] !== 'sold') {
            $validated['revenue'] = 0.00;
        }

        DungRecord::create($validated);

        return redirect()->back()->with('success', 'Dung collection logged successfully.');
    }

    public function update(Request $request, DungRecord $dungRecord)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'quantity_kg' => 'required|numeric|min:0.1',
            'usage' => 'required|in:sold,biogas,manure,stored',
            'revenue' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        if ($validated['usage'] !== 'sold') {
            $validated['revenue'] = 0.00;
        }

        $dungRecord->update($validated);

        return redirect()->back()->with('success', 'Dung log updated successfully.');
    }

    public function destroy(DungRecord $dungRecord)
    {
        $dungRecord->delete();
        return redirect()->back()->with('success', 'Dung log entry deleted successfully.');
    }
}
