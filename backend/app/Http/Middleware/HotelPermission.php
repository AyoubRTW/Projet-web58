<?php
namespace App\Http\Middleware;
use App\Support\HotelAccess;
use Closure;
use Illuminate\Http\Request;
class HotelPermission {
 public function handle(Request $request, Closure $next, string $module) {
  $p=HotelAccess::permissions($request->user()->role);
  $action=in_array($request->method(),['GET','HEAD'],true)?'read':'write';
  abort_unless(in_array($module,$p[$action],true),403,'Access denied.');
  return $next($request);
 }
}
