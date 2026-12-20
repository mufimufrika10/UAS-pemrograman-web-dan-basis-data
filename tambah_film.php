<?php
require_once "koneksi.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

$title = $data["title"] ?? "";
$genre = $data["genre"] ?? "Horror";
$duration = $data["duration"] ?? 0;
$rating = $data["rating"] ?? "17+";
$synopsis = $data["synopsis"] ?? "";
$status = $data["status"] ?? "Tayang";

if ($title == "" || $duration <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Judul dan durasi wajib diisi."
    ]);
    exit;
}

$query = mysqli_prepare(
    $conn,
    "INSERT INTO films (title, genre, duration, rating, synopsis, status)
     VALUES (?, ?, ?, ?, ?, ?)"
);

mysqli_stmt_bind_param(
    $query,
    "ssisss",
    $title,
    $genre,
    $duration,
    $rating,
    $synopsis,
    $status
);

if (mysqli_stmt_execute($query)) {
    echo json_encode([
        "success" => true,
        "message" => "Film berhasil ditambahkan."
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Film gagal ditambahkan."
    ]);
}
?>