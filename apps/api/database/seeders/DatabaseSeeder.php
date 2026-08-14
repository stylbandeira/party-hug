<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->admin()->create([
            'name' => 'Party Hug Admin',
            'email' => 'admin@partyhug.test',
        ]);

        User::factory()->company()->create([
            'name' => 'Party Hug Company',
            'email' => 'company@partyhug.test',
        ]);

        User::factory()->seller()->create([
            'name' => 'Party Hug Seller',
            'email' => 'seller@partyhug.test',
            'company_id' => User::query()->where('email', 'company@partyhug.test')->value('id'),
        ]);

        User::factory()->client()->create([
            'name' => 'Party Hug Client',
            'email' => 'client@partyhug.test',
        ]);
    }
}
