<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Animal;
use App\Models\MilkRecord;
use App\Models\Expense;
use App\Models\FoodLog;
use App\Models\DungRecord;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 0. Create Default User for Easy Login
        User::create([
            'name' => 'Farm Admin',
            'email' => 'admin@dairy.com',
            'password' => Hash::make('password'),
        ]);

        // 1. Create exactly 15 Cows
        $cowBreeds = ['Gir', 'Sahiwal', 'Holstein Friesian', 'Jersey', 'Red Sindhi'];
        $cows = [];
        for ($i = 1; $i <= 15; $i++) {
            $breed = $cowBreeds[array_rand($cowBreeds)];
            $ageInYears = rand(3, 8);
            $dob = Carbon::now()->subYears($ageInYears)->subDays(rand(1, 365));
            
            $cows[] = Animal::create([
                'tag_number' => 'COW-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'name' => 'Cow ' . $i,
                'type' => 'cow',
                'breed' => $breed,
                'gender' => 'female',
                'status' => 'active',
                'date_of_birth' => $dob,
                'notes' => 'Healthy cow. Breed: ' . $breed . '.',
            ]);
        }

        // 2. Create Milk Records, Expenses, Food Logs, and Dung Records for past 30 days
        $startDate = Carbon::now()->subDays(30);
        $endDate = Carbon::now();

        for ($date = clone $startDate; $date->lte($endDate); $date->addDay()) {
            $formattedDate = $date->format('Y-m-d');

            // --- Milk Yield Records ---
            // Averages 22 liters per cow per day (e.g. 12L in morning, 10L in evening)
            foreach (['morning', 'evening'] as $session) {
                foreach ($cows as $cow) {
                    $yield = ($session === 'morning')
                        ? (rand(110, 130) / 10)  // Avg 12L (variance 11.0 to 13.0)
                        : (rand(90, 110) / 10);  // Avg 10L (variance 9.0 to 11.0)
                        
                    MilkRecord::create([
                        'animal_id' => $cow->id,
                        'date' => $formattedDate,
                        'session' => $session,
                        'quantity' => $yield,
                        'notes' => 'Daily yield logging',
                    ]);
                }
            }

            // --- Food Logs (Scaled for 15 Cows) ---
            // Green Food (Avg 15kg per cow = 225kg)
            FoodLog::create([
                'date' => $formattedDate,
                'food_type' => 'Green Food',
                'quantity_kg' => rand(210, 240),
                'cost' => rand(1100, 1200) / 10,
                'notes' => 'Fresh green grass feed',
            ]);
            // Sarki Pend (Cottonseed cake - Avg 2.5kg per cow = ~37kg)
            FoodLog::create([
                'date' => $formattedDate,
                'food_type' => 'Sarki Pend',
                'quantity_kg' => rand(32, 42),
                'cost' => rand(1200, 1500) / 10,
                'notes' => 'Cottonseed cake high fat feed',
            ]);
            // Gahu Bhussa (Wheat bran - Avg 3.5kg per cow = ~52kg)
            FoodLog::create([
                'date' => $formattedDate,
                'food_type' => 'Gahu Bhussa',
                'quantity_kg' => rand(45, 58),
                'cost' => rand(800, 1000) / 10,
                'notes' => 'Wheat bran digest feed',
            ]);
            // Goli Pend (Feed pellets - Avg 2.5kg per cow = ~37kg)
            FoodLog::create([
                'date' => $formattedDate,
                'food_type' => 'Goli Pend',
                'quantity_kg' => rand(32, 42),
                'cost' => rand(1000, 1200) / 10,
                'notes' => 'Feed pellets',
            ]);
            // Barli (Barley mash from corn seeds - Avg 1.5kg per cow = ~22kg)
            FoodLog::create([
                'date' => $formattedDate,
                'food_type' => 'Barli',
                'quantity_kg' => rand(18, 26),
                'cost' => rand(600, 800) / 10,
                'notes' => 'Barley mash feed made from corn seeds',
            ]);

            // --- Dung Records (Scaled for 15 Cows) ---
            // Avg cow produces ~15kg dung daily (15 cows = ~225kg)
            $dungQty = rand(210, 240);
            
            $usage = 'stored';
            $revenue = 0.00;
            $randUsage = rand(1, 10);
            
            if ($randUsage <= 4) {
                $usage = 'biogas';
            } elseif ($randUsage <= 7) {
                $usage = 'manure';
            } else {
                $usage = 'sold';
                $revenue = $dungQty * (rand(20, 30) / 10); // Sell at Rs 2 to 3 per kg
            }

            DungRecord::create([
                'date' => $formattedDate,
                'quantity_kg' => $dungQty,
                'usage' => $usage,
                'revenue' => $revenue,
                'notes' => 'Cleanup. Mode: ' . $usage,
            ]);

            // --- Daily Expenses ---
            // Labor cost: Rs 250 daily (scaled down)
            Expense::create([
                'date' => $formattedDate,
                'category' => 'labor',
                'amount' => 250.00,
                'description' => 'Daily farm labor payment',
            ]);

            // Utility (electricity, water): Rs 75 daily
            Expense::create([
                'date' => $formattedDate,
                'category' => 'utility',
                'amount' => 75.00,
                'description' => 'Water and electricity usage',
            ]);

            // Random Medical Expenses (once a week)
            if (rand(1, 7) === 1) {
                Expense::create([
                    'date' => $formattedDate,
                    'category' => 'medicine',
                    'amount' => rand(500, 1200),
                    'description' => 'Veterinary checkup & vaccination',
                ]);
            }

            // Random maintenance expenses (once in 10 days)
            if (rand(1, 10) === 1) {
                Expense::create([
                    'date' => $formattedDate,
                    'category' => 'maintenance',
                    'amount' => rand(800, 2000),
                    'description' => 'Shed repair & sanitization',
                ]);
            }
        }
    }
}
