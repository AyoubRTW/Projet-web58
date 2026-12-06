<?php
namespace App\Support;
class HotelAccess {
 public const ROLES=['admin','receptionist','accountant','housekeeping','restaurant'];
 public static function permissions(string $role): array {
  $all=['rooms','guests','reservations','staff','restaurant','housekeeping','payments'];
  return match($role){
   'admin'=>['read'=>$all,'write'=>$all,'pages'=>array_merge(['dashboard'],$all,['reports','accounts'])],
   'receptionist'=>['read'=>['rooms','guests','reservations','housekeeping'],'write'=>['rooms','guests','reservations'],'pages'=>['rooms','guests','reservations']],
   'accountant'=>['read'=>['rooms','guests','reservations','payments','restaurant'],'write'=>['payments'],'pages'=>['payments','reports']],
   'housekeeping'=>['read'=>['rooms','staff','housekeeping'],'write'=>['housekeeping'],'pages'=>['housekeeping']],
   'restaurant'=>['read'=>['restaurant'],'write'=>['restaurant'],'pages'=>['restaurant']],
   default=>['read'=>[],'write'=>[],'pages'=>[]]
  };
 }
}
