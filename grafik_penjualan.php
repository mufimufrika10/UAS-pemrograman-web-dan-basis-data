<?php
require_once "koneksi.php";

header("Content-Type: application/json");

$query = "
    SELECT
        DAYNAME(s.show_date) AS hari,
        DAYOFWEEK(s.show_date) AS urutan,
        COUNT(t.id) AS total_tiket
    FROM tickets t
    JOIN showtimes s ON t.showtime_id = s.id
    GROUP BY DAYOFWEEK(s.show_date), DAYNAME(s.show_date)
    ORDER BY urutan
";

$result = mysqli_query($conn, $query);

$data = [];

$namaHari = [
    1 => "Minggu",
    2 => "Senin",
    3 => "Selasa",
    4 => "Rabu",
    5 => "Kamis",
    6 => "Jumat",
    7 => "Sabtu"
];

while ($row = mysqli_fetch_assoc($result)) {
    $urutan = (int)$row["urutan"];

    $data[] = [
        "hari" => $namaHari[$urutan],
        "total_tiket" => (int)$row["total_tiket"]
    ];
}

echo json_encode($data);
?>