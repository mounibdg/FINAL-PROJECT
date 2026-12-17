<?php
require "db.php";

$data = json_decode(file_get_contents("php://input") , true);
$email = trim($data["email"] ?? "");

$password = $data["password"] ?? "";

$stmt = $conn->prepare("SELECT client_id , username , email , password FROM clients where email=?");
$stmt->bind_param ("s" , $email);
$stmt->execute();
$result = $stmt->get_result();

if($user = $result->fetch_assoc()){
    if(password_verify($password, $user["password"])){
        $mStmt = $conn->prepare("SELECT * FROM body_metrics WHERE client_id = ? ORDER BY metric_id DESC LIMIT 1");
        $mStmt->bind_param("i" , $user["client_id"]);
        $mStmt->execute();
        $metrics = $mStmt->get_result()->fetch_assoc();

        unset($user["password"]);

        echo json_encode (["success" => true , "user" => $user, "metrics"=> $metrics]);
        exit;
    }
}

echo json_encode(["success" => false , "message" => "Invalid email or password"]);
?>