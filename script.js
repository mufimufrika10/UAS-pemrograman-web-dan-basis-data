let films = [];
let salesChart = null;

// MENGAMBIL DATA FILM
async function ambilFilm() {
  try {
    const response = await fetch("backend/tampil_film.php");
    if (!response.ok) throw new Error("Gagal mengambil data film");

    films = await response.json();
    tampilkanFilm();
  } catch (error) {
    console.error(error);
    alert("Gagal mengambil data film dari database.");
  }
}

// MENAMPILKAN DATA FILM DAN POSTER
function tampilkanFilm(data = films) {
  const tabel = document.getElementById("filmTable");
  const total = document.getElementById("totalFilm");

  // TABEL FILM
  if (tabel) {
    tabel.innerHTML = "";

    if (data.length === 0) {
      tabel.innerHTML = `
        <tr><td colspan="5">Data film tidak ditemukan.</td></tr>
      `;
    }

    data.forEach(function(film) {
      const index = films.findIndex(item => item.id == film.id);

      tabel.innerHTML += `
        <tr>
          <td><strong>${film.title || "-"}</strong></td>
          <td><span class="genre">${film.genre || "-"}</span></td>
          <td>${film.duration || "-"} menit</td>
          <td>${film.rating || "-"}</td>
          <td>
            <button class="action-btn" onclick="editFilm(${index})">Edit</button>
            <button class="action-btn" onclick="hapusFilm(${index})">Hapus</button>
          </td>
        </tr>
      `;
    });
  }

  if (total) total.textContent = films.length;

  // KATALOG POSTER FILM
  const posterGrid = document.getElementById("posterGrid");

  if (posterGrid) {
    posterGrid.innerHTML = "";

    if (data.length === 0) {
      posterGrid.innerHTML = "<p>Belum ada film.</p>";
    }

    data.forEach(function(film) {
      const poster = film.poster || "";

      posterGrid.innerHTML += `
        <div class="poster-card">
          <div class="poster-image">
            <div class="poster-placeholder">DARKSCREEN</div>

            ${poster ? `
              <img
                src="${poster}"
                alt="Poster ${film.title}"
                onerror="this.style.display='none'"
              >
            ` : ""}

            <span class="poster-status">
              ${film.status || "Tayang"}
            </span>
          </div>

          <div class="poster-info">
            <h3>${film.title || "Judul tidak tersedia"}</h3>
            <p>${film.genre || "Film"} • ${film.duration || "-"} menit</p>
            <span class="poster-rating">
              ⭐ ${film.rating || "-"}
            </span>
          </div>
        </div>
      `;
    });
  }
}

// TAMBAH FILM
async function tambahFilm() {
  const title = prompt("Masukkan judul film:");
  if (!title || !title.trim()) return;

  const duration = prompt("Masukkan durasi film (menit):");
  if (!duration || !Number.isFinite(Number(duration)) || Number(duration) <= 0) {
    alert("Durasi harus berupa angka lebih dari 0.");
    return;
  }

  const rating = prompt("Masukkan rating usia:", "17+");
  if (!rating) return;

  const data = {
    title: title.trim(),
    genre: "Horror",
    duration: Number(duration),
    rating: rating.trim(),
    synopsis: "",
    status: "Tayang"
  };

  try {
    const response = await fetch("backend/tambah_film.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const hasil = await response.json();
    alert(hasil.message);

    if (hasil.success) {
      await ambilFilm();
      await ambilStatistik();
    }
  } catch (error) {
    console.error(error);
    alert("Gagal menambahkan film.");
  }
}

// EDIT FILM
async function editFilm(index) {
  const film = films[index];
  if (!film) return;

  const title = prompt("Ubah judul film:", film.title);
  if (!title || !title.trim()) return;

  const duration = prompt("Ubah durasi film:", film.duration);
  if (!duration || !Number.isFinite(Number(duration)) || Number(duration) <= 0) {
    alert("Durasi harus berupa angka lebih dari 0.");
    return;
  }

  const rating = prompt("Ubah rating usia:", film.rating);
  if (!rating) return;

  const data = {
    id: film.id,
    title: title.trim(),
    genre: film.genre,
    duration: Number(duration),
    rating: rating.trim(),
    synopsis: film.synopsis || "",
    status: film.status || "Tayang"
  };

  try {
    const response = await fetch("backend/edit_film.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const hasil = await response.json();
    alert(hasil.message);

    if (hasil.success) await ambilFilm();
  } catch (error) {
    console.error(error);
    alert("Gagal mengedit film.");
  }
}

// HAPUS FILM
async function hapusFilm(index) {
  const film = films[index];
  if (!film) return;

  const konfirmasi = confirm(`Yakin ingin menghapus film ${film.title}?`);
  if (!konfirmasi) return;

  try {
    const response = await fetch("backend/hapus_film.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: film.id })
    });

    const hasil = await response.json();
    alert(hasil.message);

    if (hasil.success) {
      await ambilFilm();
      await ambilStatistik();
    }
  } catch (error) {
    console.error(error);
    alert("Gagal menghapus film.");
  }
}

// PENCARIAN FILM
function cariFilm() {
  const search = document.getElementById("searchFilm");
  if (!search) return;

  const kataKunci = search.value.toLowerCase();

  const hasil = films.filter(film =>
    (film.title || "").toLowerCase().includes(kataKunci)
  );

  tampilkanFilm(hasil);
}

// MENGAMBIL STATISTIK DATABASE
async function ambilStatistik() {
  try {
    const response = await fetch("backend/statistik.php");
    if (!response.ok) throw new Error("Gagal mengambil statistik");

    const data = await response.json();

    document.getElementById("totalFilm").textContent = data.totalFilm;
    document.getElementById("totalStudio").textContent = data.totalStudio;
    document.getElementById("totalTiket").textContent = data.totalTiket;

    document.getElementById("totalPendapatan").textContent =
      "Rp" + Number(data.totalPendapatan).toLocaleString("id-ID");

  } catch (error) {
    console.error("Gagal mengambil statistik:", error);
  }
}

// GRAFIK PENJUALAN DARI DATABASE
async function buatGrafik() {
  const canvas = document.getElementById("salesChart");
  if (!canvas) return;

  try {
    const response = await fetch("backend/grafik_penjualan.php");
    if (!response.ok) throw new Error("Gagal mengambil data grafik");

    const data = await response.json();

    const labels = data.map(item => item.hari);
    const jumlahTiket = data.map(item => item.total_tiket);

    if (salesChart) salesChart.destroy();

    salesChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [{
          label: "Jumlah Tiket Terjual",
          data: jumlahTiket,
          backgroundColor: "#a51e2b",
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: "#ffffff" }
          }
        },
        scales: {
          x: {
            ticks: { color: "#aaaaaa" },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
              color: "#aaaaaa"
            },
            grid: { color: "#333333" }
          }
        }
      }
    });

  } catch (error) {
    console.error("Grafik gagal dimuat:", error);
  }
}

// MENGAMBIL LAPORAN PENJUALAN
async function ambilLaporan() {
  try {
    const response = await fetch("backend/laporan_penjualan.php");
    if (!response.ok) throw new Error("Gagal mengambil laporan");

    const data = await response.json();
    const tabel = document.getElementById("laporanTable");

    if (!tabel) return;

    tabel.innerHTML = "";

    if (data.length === 0) {
      tabel.innerHTML = `
        <tr><td colspan="8">Belum ada data penjualan.</td></tr>
      `;
      return;
    }

    data.forEach(item => {
      tabel.innerHTML += `
        <tr>
          <td>${item.booking_code || "-"}</td>
          <td>${item.customer_name || "-"}</td>
          <td>${item.film || "-"}</td>
          <td>${item.show_date || "-"}</td>
          <td>${item.show_time || "-"}</td>
          <td>${item.seat_number || "-"}</td>
          <td>Rp${Number(item.price || 0).toLocaleString("id-ID")}</td>
          <td>${item.status || "-"}</td>
        </tr>
      `;
    });

  } catch (error) {
    console.error("Gagal memuat laporan:", error);
  }
}

// MENU SIDEBAR AKTIF OTOMATIS
function aturMenuSidebar() {
  const menuLinks = document.querySelectorAll(".sidebar nav a");

  const sections = [
    document.getElementById("dashboard"),
    document.getElementById("films"),
    document.getElementById("studios"),
    document.getElementById("laporan")
  ].filter(Boolean);

  function ubahMenuAktif() {
    let bagianAktif = "dashboard";

    sections.forEach(section => {
      const posisi = section.getBoundingClientRect();

      if (posisi.top <= 180) {
        bagianAktif = section.id;
      }
    });

    menuLinks.forEach(link => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === "#" + bagianAktif
      );
    });
  }

  menuLinks.forEach(link => {
    link.addEventListener("click", function() {
      menuLinks.forEach(item => item.classList.remove("active"));
      this.classList.add("active");
    });
  });

  window.addEventListener("scroll", ubahMenuAktif);
  ubahMenuAktif();
}

// MENJALANKAN SEMUA FUNGSI
document.addEventListener("DOMContentLoaded", function() {
  ambilFilm();
  ambilStatistik();
  buatGrafik();
  ambilLaporan();

  const search = document.getElementById("searchFilm");

  if (search) {
    search.addEventListener("input", cariFilm);
  }

  aturMenuSidebar();
});