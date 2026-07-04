<?php

namespace App\Http\Controllers;

use App\Models\MilkRecord;
use App\Models\Animal;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class MilkRecordController extends Controller
{
    public function index(Request $request)
    {
        $query = MilkRecord::with('animal');

        // Filter by Date range
        $startDate = $request->filled('start_date') ? $request->start_date : Carbon::now()->subDays(14)->format('Y-m-d');
        $endDate = $request->filled('end_date') ? $request->end_date : Carbon::now()->format('Y-m-d');
        
        $query->whereDate('date', '>=', $startDate)
              ->whereDate('date', '<=', $endDate);

        // Filter by Animal
        if ($request->filled('animal_id')) {
            $query->where('animal_id', $request->animal_id);
        }

        // Filter by Session
        if ($request->filled('session')) {
            $query->where('session', $request->session);
        }

        $records = $query->orderBy('date', 'desc')->orderBy('session')->get();

        // Get milking animals (active cows & buffaloes)
        $animals = Animal::whereIn('type', ['cow', 'buffalo'])
            ->where('status', 'active')
            ->orderBy('tag_number')
            ->get(['id', 'tag_number', 'name', 'type']);

        // Grouped stats for charts
        $dailyTotals = MilkRecord::select('date', DB::raw('SUM(quantity) as total'))
            ->whereDate('date', '>=', $startDate)
            ->whereDate('date', '<=', $endDate)
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function ($record) {
                return [
                    'date' => Carbon::parse($record->date)->format('M d'),
                    'Quantity' => (float)$record->total
                ];
            });

        return Inertia::render('Milk/Index', [
            'records' => $records,
            'animals' => $animals,
            'dailyTotals' => $dailyTotals,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'animal_id' => $request->animal_id,
                'session' => $request->session,
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'animal_id' => 'nullable|exists:animals,id',
            'date' => 'required|date',
            'session' => 'required|in:morning,evening',
            'quantity' => 'required|numeric|min:0.1|max:100',
            'notes' => 'nullable|string',
        ]);

        MilkRecord::create($validated);

        return redirect()->back()->with('success', 'Milk yield logged successfully.');
    }

    public function update(Request $request, MilkRecord $milkRecord)
    {
        $validated = $request->validate([
            'animal_id' => 'nullable|exists:animals,id',
            'date' => 'required|date',
            'session' => 'required|in:morning,evening',
            'quantity' => 'required|numeric|min:0.1|max:100',
            'notes' => 'nullable|string',
        ]);

        $milkRecord->update($validated);

        return redirect()->back()->with('success', 'Milk log updated successfully.');
    }

    public function destroy(MilkRecord $milkRecord)
    {
        $milkRecord->delete();
        return redirect()->back()->with('success', 'Milk log deleted successfully.');
    }
}
