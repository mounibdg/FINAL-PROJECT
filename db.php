<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST , GET , OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD']=== 'OPTIONS'){
    exit(0);
}

$conn = new mysqli("localhost" , "root" , "", "fitclients");

if($conn->connect_error){
    die(json_encode(["success" => false , "message" => "Database connection failed"]));
}
?>