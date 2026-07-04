<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\MilkRecordController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\FoodLogController;
use App\Http\Controllers\DungRecordController;
use App\Http\Controllers\AuthController;

// Auth Routes (Guest)
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});

// Protected Operations Routes (Auth)
Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    
    // Dashboard
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

    // Animals CRUD
    Route::prefix('animals')->name('animals.')->group(function () {
        Route::get('/', [AnimalController::class, 'index'])->name('index');
        Route::post('/', [AnimalController::class, 'store'])->name('store');
        Route::put('/{animal}', [AnimalController::class, 'update'])->name('update');
        Route::delete('/{animal}', [AnimalController::class, 'destroy'])->name('destroy');
    });

    // Milk Records CRUD
    Route::prefix('milk')->name('milk.')->group(function () {
        Route::get('/', [MilkRecordController::class, 'index'])->name('index');
        Route::post('/', [MilkRecordController::class, 'store'])->name('store');
        Route::put('/{milkRecord}', [MilkRecordController::class, 'update'])->name('update');
        Route::delete('/{milkRecord}', [MilkRecordController::class, 'destroy'])->name('destroy');
    });

    // Expenses CRUD
    Route::prefix('expenses')->name('expenses.')->group(function () {
        Route::get('/', [ExpenseController::class, 'index'])->name('index');
        Route::post('/', [ExpenseController::class, 'store'])->name('store');
        Route::put('/{expense}', [ExpenseController::class, 'update'])->name('update');
        Route::delete('/{expense}', [ExpenseController::class, 'destroy'])->name('destroy');
    });

    // Food Logs CRUD
    Route::prefix('food')->name('food.')->group(function () {
        Route::get('/', [FoodLogController::class, 'index'])->name('index');
        Route::post('/', [FoodLogController::class, 'store'])->name('store');
        Route::put('/{foodLog}', [FoodLogController::class, 'update'])->name('update');
        Route::delete('/{foodLog}', [FoodLogController::class, 'destroy'])->name('destroy');
    });

    // Dung Records CRUD
    Route::prefix('dung')->name('dung.')->group(function () {
        Route::get('/', [DungRecordController::class, 'index'])->name('index');
        Route::post('/', [DungRecordController::class, 'store'])->name('store');
        Route::put('/{dungRecord}', [DungRecordController::class, 'update'])->name('update');
        Route::delete('/{dungRecord}', [DungRecordController::class, 'destroy'])->name('destroy');
    });
    });
