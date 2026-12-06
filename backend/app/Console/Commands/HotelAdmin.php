<?php
namespace App\Console\Commands;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
class HotelAdmin extends Command {
 protected $signature='hotel:admin';
 protected $description='Create a hotel administrator account';
 public function handle(): int {
  $name=$this->ask('Name','Administrator'); $email=$this->ask('Email');
  if (!filter_var($email,FILTER_VALIDATE_EMAIL)) { $this->error('Invalid email.'); return 1; }
  $password=$this->secret('Password (minimum 12 characters)');
  if (strlen($password ?? '')<12 || $password!==$this->secret('Confirm password')) { $this->error('Passwords do not match or are too short.'); return 1; }
  $user=User::where('email',$email)->first() ?? new User(); if ($user->exists && !$this->confirm('Update this existing account and grant administrator access?')) return 1; $user->role='admin'; $user->name=$name; $user->email=$email; $user->password=Hash::make($password); $user->save(); $user->tokens()->delete();
  $this->info('Account created.'); return 0;
 }
}
