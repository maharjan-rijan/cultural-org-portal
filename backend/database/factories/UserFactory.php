<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/** @extends Factory<User> */
class UserFactory extends Factory
{
    protected $model = User::class;

    protected static ?string $password = null;

    public function definition(): array
    {
        $province = fake()->randomElement(['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']);

        return [
            'name'               => fake()->name(),
            'email'              => fake()->unique()->userName() . '@example.org', // example.org is reserved for demos
            'phone'              => '98' . fake()->unique()->numerify('########'),
            'email_verified_at'  => now(),
            'password'           => static::$password ??= Hash::make('Password@123'),
            'remember_token'     => Str::random(10),

            'gender'             => fake()->randomElement(['male', 'female', 'other']),
            'date_of_birth'      => fake()->dateTimeBetween('-60 years', '-18 years')->format('Y-m-d'),
            'occupation'         => fake()->randomElement(['Teacher', 'Farmer', 'Student', 'Engineer', 'Business', 'Artist']),
            'preferred_language' => fake()->randomElement(['en', 'ne', 'new']),

            'province'           => $province,
            'district'           => fake()->city(),
            'municipality'       => fake()->city(),
            'ward_no'            => fake()->numberBetween(1, 20),
            'address'            => fake()->streetName(),

            'status'             => 'active',
        ];
    }

    public function unverified(): static
    {
        return $this->state(fn() => ['email_verified_at' => null]);
    }

    public function suspended(): static
    {
        return $this->state(fn() => ['status' => 'suspended']);
    }
}
