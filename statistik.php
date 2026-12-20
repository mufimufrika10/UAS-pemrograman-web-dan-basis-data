<?php
require_once "koneksi.php";

header("Content-Type: application/json");

// Menghitung total film
$film = mysqli_query($conn, "SELECT COUNT(*) AS total FROM films");
$totalFilm = mysqli_fetch_assoc($film)["total"];

// Menghitung total studio
$studio = mysqli_query($conn, "SELECT COUNT(*) AS total FROM studios");
$totalStudio = mysqli_fetch_assoc($studio)["total"];

// Menghitung total tiket
$tiket = mysqli_query($conn, "SELECT COUNT(*) AS total FROM tickets");
$totalTiket = mysqli_fetch_assoc($tiket)["total"];

// Menghitung total pendapatan tiket
$pendapatan = mysqli_query($conn, "SELECT COALESCE(SUM(price), 0) AS total FROM tickets");
$totalPendapatan = mysqli_fetch_assoc($pendapatan)["total"];

echo json_encode([
    "totalFilm" => (int)$totalFilm,
    "totalStudio" => (int)$totalStudio,
    "totalTiket" => (int)$totalTiket,
    "totalPendapatan" => (float)$totalPendapatan
]);
?>