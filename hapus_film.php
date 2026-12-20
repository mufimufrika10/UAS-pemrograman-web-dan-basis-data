<?php
require_once "koneksi.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);
$id = $data["id"] ?? 0;

$query = mysqli_prepare($conn, "DELETE FROM films WHERE id=?");
mysqli_stmt_bind_param($query, "i", $id);

if (mysqli_stmt_execute($query)) {
    echo json_encode([
        "success" => true,
        "message" => "Film berhasil dihapus."
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Film gagal dihapus."
    ]);
}
?>