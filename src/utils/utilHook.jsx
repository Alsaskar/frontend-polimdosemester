import moment from 'moment-timezone';
import { DateTime } from 'luxon'

export const formatHarga = (harga) => {
    if (!harga) return '0';

    const [integerPart, decimalPart] = harga.toString().split('.');

    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    // Batasi maksimal 3 digit desimal (dan hilangkan jika tidak ada)
    if (decimalPart !== undefined) {
        const limitedDecimal = decimalPart.substring(0, 3);
        return `${formattedInteger},${limitedDecimal}`;
    }

    return formattedInteger;
}

export const getTodayDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0'); // Bulan dimulai dari 0, jadi perlu +1
    const dd = String(today.getDate()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}`;
};

export const generateKodeRandom = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export const formatTanggal = (tanggal) => {
    // Memisahkan string tanggal menggunakan '-'
    const [tahun, bulan, hari] = tanggal.split('-');

    // Mengembalikan format yang diinginkan
    return `${hari}-${bulan}-${tahun}`;
}

export const formatToIndonesianDate = (datetimeStr) => {
    const parts = datetimeStr.split(/[-T:.Z]/);
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    const hour = parts[3];
    const minute = parts[4];
    const second = parts[5];

    return `${day}-${month}-${year} ${hour}:${minute}:${second}`;
};

export const formatTanggalJam = (dateString) => {
    const [tanggal, waktu] = dateString.split(' '); // Pisahkan tanggal dan waktu
    const [tahun, bulan, hari] = tanggal.split('-'); // Pisahkan tahun, bulan, dan hari

    return `${hari}-${bulan}-${tahun} ${waktu}`;
}

export const formatTanggalJamLaporan = (dateString) => {
    const dateObj = new Date(dateString);

    const tahun = dateObj.getFullYear();
    const bulan = String(dateObj.getMonth() + 1).padStart(2, '0');
    const hari = String(dateObj.getDate()).padStart(2, '0');

    const jam = String(dateObj.getHours()).padStart(2, '0');
    const menit = String(dateObj.getMinutes()).padStart(2, '0');

    return `${hari}-${bulan}-${tahun} ${jam}:${menit}`;
};

export const capitalizeWords = (text) => {
    return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

export const getFormattedDateTime = () => {
    return DateTime.now().setZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
        .toFormat('yyyy-MM-dd HH:mm:ss');
}

export const formatTglByMoment = (isoString) => {
    return moment.utc(isoString).tz("Asia/Jakarta").format('DD-MM-YYYY HH:mm:ss');
}

export const getTimeHours = () => {
    const time = new Date();

    const tanggal = time.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const jam = time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });

    return `${tanggal} ${jam}`;
}

export const showTanggal = (isoString) => {
    const [datePart, timePart] = isoString.split("T");
    const [year, month, day] = datePart.split("-");
    const [hour, minute] = timePart.split(":");

    return `${day}-${month}-${year} ${hour}:${minute}`;
}

export const konversiHuruf = (nilai) => {
    if (nilai >= 90) return 'A+';
    if (nilai >= 85) return 'A';
    if (nilai >= 80) return 'B+';
    if (nilai >= 75) return 'B';
    if (nilai >= 65) return 'C';
    if (nilai >= 55) return 'D';

    return 'E';
}

export const konversiAngka = (huruf) => {
    switch (huruf) {
        case 'A+': return 95;
        case 'A': return 90;
        case 'B+': return 85;
        case 'B': return 80;
        case 'C': return 70;
        case 'D': return 60;
        case 'E': return 50;

        default: return null;
    }
}