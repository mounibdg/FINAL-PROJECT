<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

$conn = new mysqli("localhost", "root" , "", "fitclients");
if ($conn->connect_error){
    echo json_encode(["success"=> false , "message" => "DB connection failed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input" ), true);
$client_id = intval($data["client_id"]  ?? 0);
$exercise = trim($data["exercise_title"] ?? "");
$cmt = trim($data["cmt"] ?? "");

if (!$client_id || $exercise ==="" || $cmt === ""){
    echo json_encode(["success" => false , "message" => "Missing user, exercise , or comment"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO video_comments (client_id , exercise_title , cmt ) VALUES (? , ? , ?)");
$stmt->bind_param("iss" , $client_id , $exercise , $cmt);

if ($stmt->execute()){
    echo json_encode (["success" => true , "message" => "Comment sent!"]);
}else{
    echo json_encode(["success" => false , "message" => "Failed to save comment"]);
}

$stmt->close();
$conn->close();
?>