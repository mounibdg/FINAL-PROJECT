<?php

require "db.php";
$data = json_decode(file_get_contents("php://input") , true);
$client_id = $data["client_id"]?? null ;

if (!$client_id){
    echo json_encode(["success"  => false , "message" => "Not logged in"]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO body_metrics (client_id , gender , age , weight_kg , height_cm , daily_calories , protein_g , carbs_g , fat_g) VALUES(? , ? , ? , ? , ? , ? , ? , ? , ? )" 

);

$stmt->bind_param(
    "isiddiiii",
    $client_id ,
    $data["gender"],
    $data["age"],
    $data["weight_kg"],      
    $data["height_cm"],      
    $data["daily_calories"], 
    $data["protein_g"],      
    $data["carbs_g"],        
    $data["fat_g"]
);

if($stmt->execute()){
    echo json_encode (["success" => true , "message" => "Metrics saved to your profile!"]);
}else {
    echo json_encode (["success" => false , "meassage" => "Failed to save metrics"]);
}
?>