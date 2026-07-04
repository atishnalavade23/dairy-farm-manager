<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\Rule;

class AnimalController extends Controller
{
    public function index(Request $request)
    {
        $query = Animal::with('mother');

        // Filter by Type
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        // Filter by Status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Search by Tag Number or Name
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('tag_number', 'like', "%{$search}%")
                  ->orWhere('name', 'like', "%{$search}%")
                  ->orWhere('breed', 'like', "%{$search}%");
            });
        }

        $animals = $query->orderBy('tag_number')->get();

        // Get potential mothers (only cows and buffaloes)
        $mothers = Animal::whereIn('type', ['cow', 'buffalo'])
            ->where('status', 'active')
            ->orderBy('tag_number')
            ->get(['id', 'tag_number', 'name', 'type']);

        return Inertia::render('Animals/Index', [
            'animals' => $animals,
            'mothers' => $mothers,
            'filters' => $request->only(['type', 'status', 'search']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'tag_number' => 'required|string|unique:animals,tag_number',
            'name' => 'nullable|string|max:255',
            'type' => 'required|in:cow,buffalo,calf',
            'breed' => 'nullable|string|max:255',
            'gender' => 'required|in:male,female',
            'status' => 'required|in:active,sold,deceased',
            'date_of_birth' => 'nullable|date',
            'mother_id' => [
                'nullable',
                Rule::exists('animals', 'id')->where(function ($query) {
                    $query->whereIn('type', ['cow', 'buffalo']);
                }),
            ],
            'notes' => 'nullable|string',
        ]);

        Animal::create($validated);

        return redirect()->back()->with('success', 'Animal added successfully.');
    }

    public function update(Request $request, Animal $animal)
    {
        $validated = $request->validate([
            'tag_number' => ['required', 'string', Rule::unique('animals')->ignore($animal->id)],
            'name' => 'nullable|string|max:255',
            'type' => 'required|in:cow,buffalo,calf',
            'breed' => 'nullable|string|max:255',
            'gender' => 'required|in:male,female',
            'status' => 'required|in:active,sold,deceased',
            'date_of_birth' => 'nullable|date',
            'mother_id' => [
                'nullable',
                Rule::exists('animals', 'id')->where(function ($query) use ($animal) {
                    $query->whereIn('type', ['cow', 'buffalo'])->where('id', '!=', $animal->id);
                }),
            ],
            'notes' => 'nullable|string',
        ]);

        $animal->update($validated);

        return redirect()->back()->with('success', 'Animal updated successfully.');
    }

    public function destroy(Animal $animal)
    {
        $animal->delete();
        return redirect()->back()->with('success', 'Animal removed successfully.');
    }
}
