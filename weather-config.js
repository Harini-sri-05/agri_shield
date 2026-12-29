/* =====================================================================
   AgriShield — Regional Weather & District Configuration (Single Config File)
   Adjust warning limits and Tamil Nadu district coordinates here.
   ===================================================================== */

window.AGRISHIELD_WEATHER_CONFIG = {
  apiBaseUrl: "https://api.open-meteo.com/v1/forecast",
  timeoutMs: 12000,

  /* Farm warning thresholds — adjust anytime */
  thresholds: {
    rainMm: 2.0,          // Current or daily rain >= 2.0 mm triggers rain warning
    rainChancePct: 50,    // Any 7-day rain probability >= 50% triggers rain warning
    highHumidityPct: 75,  // Current relative humidity >= 75% triggers spoilage warning
    highTempC: 36         // Current temperature >= 36°C triggers ventilation warning
  },

  /* All 38 Tamil Nadu districts (alphabetical) */
  districts: [
    { id: "ariyalur", nameEn: "Ariyalur", nameTa: "அரியலூர்", lat: 11.1401, lon: 79.0786 },
    { id: "chengalpattu", nameEn: "Chengalpattu", nameTa: "செங்கல்பட்டு", lat: 12.6918, lon: 79.9766 },
    { id: "chennai", nameEn: "Chennai", nameTa: "சென்னை", lat: 13.0827, lon: 80.2707 },
    { id: "coimbatore", nameEn: "Coimbatore", nameTa: "கோயம்புத்தூர்", lat: 11.0168, lon: 76.9558 },
    { id: "cuddalore", nameEn: "Cuddalore", nameTa: "கடலூர்", lat: 11.7480, lon: 79.7714 },
    { id: "dharmapuri", nameEn: "Dharmapuri", nameTa: "தருமபுரி", lat: 12.1211, lon: 78.1582 },
    { id: "dindigul", nameEn: "Dindigul", nameTa: "திண்டுக்கல்", lat: 10.3624, lon: 77.9695 },
    { id: "erode", nameEn: "Erode", nameTa: "ஈரோடு", lat: 11.3410, lon: 77.7172 },
    { id: "kallakurichi", nameEn: "Kallakurichi", nameTa: "கள்ளக்குறிச்சி", lat: 11.7384, lon: 78.9639 },
    { id: "kancheepuram", nameEn: "Kancheepuram", nameTa: "காஞ்சிபுரம்", lat: 12.8342, lon: 79.7036 },
    { id: "kanyakumari", nameEn: "Kanyakumari", nameTa: "கன்னியாகுமரி", lat: 8.0883, lon: 77.5385 },
    { id: "karur", nameEn: "Karur", nameTa: "கரூர்", lat: 10.9601, lon: 78.0766 },
    { id: "krishnagiri", nameEn: "Krishnagiri", nameTa: "கிருஷ்ணகிரி", lat: 12.5186, lon: 78.2137 },
    { id: "madurai", nameEn: "Madurai", nameTa: "மதுரை", lat: 9.9252, lon: 78.1198 },
    { id: "mayiladuthurai", nameEn: "Mayiladuthurai", nameTa: "மயிலாடுதுறை", lat: 11.1035, lon: 79.6550 },
    { id: "nagapattinam", nameEn: "Nagapattinam", nameTa: "நாகப்பட்டினம்", lat: 10.7672, lon: 79.8449 },
    { id: "namakkal", nameEn: "Namakkal", nameTa: "நாமக்கல்", lat: 11.2189, lon: 78.1674 },
    { id: "nilgiris", nameEn: "Nilgiris", nameTa: "நீலகிரி", lat: 11.4102, lon: 76.6950 },
    { id: "perambalur", nameEn: "Perambalur", nameTa: "பெரம்பலூர்", lat: 11.2342, lon: 78.8807 },
    { id: "pudukkottai", nameEn: "Pudukkottai", nameTa: "புதுக்கோட்டை", lat: 10.3797, lon: 78.8208 },
    { id: "ramanathapuram", nameEn: "Ramanathapuram", nameTa: "இராமநாதபுரம்", lat: 9.3639, lon: 78.8395 },
    { id: "ranipet", nameEn: "Ranipet", nameTa: "ராணிப்பேட்டை", lat: 12.9275, lon: 79.3330 },
    { id: "salem", nameEn: "Salem", nameTa: "சேலம்", lat: 11.6643, lon: 78.1460 },
    { id: "sivaganga", nameEn: "Sivaganga", nameTa: "சிவகங்கை", lat: 9.8433, lon: 78.4809 },
    { id: "tenkasi", nameEn: "Tenkasi", nameTa: "தென்காசி", lat: 8.9594, lon: 77.3161 },
    { id: "thanjavur", nameEn: "Thanjavur", nameTa: "தஞ்சாவூர்", lat: 10.7870, lon: 79.1378 },
    { id: "theni", nameEn: "Theni", nameTa: "தேனி", lat: 10.0104, lon: 77.4768 },
    { id: "thoothukudi", nameEn: "Thoothukudi", nameTa: "தூத்துக்குடி", lat: 8.7642, lon: 78.1348 },
    { id: "tiruchirappalli", nameEn: "Tiruchirappalli", nameTa: "திருச்சிராப்பள்ளி", lat: 10.7905, lon: 78.7047 },
    { id: "tirunelveli", nameEn: "Tirunelveli", nameTa: "திருநெல்வேலி", lat: 8.7139, lon: 77.7567 },
    { id: "tirupathur", nameEn: "Tirupathur", nameTa: "திருப்பத்தூர்", lat: 12.4950, lon: 78.5678 },
    { id: "tiruppur", nameEn: "Tiruppur", nameTa: "திருப்பூர்", lat: 11.1085, lon: 77.3411 },
    { id: "tiruvallur", nameEn: "Tiruvallur", nameTa: "திருவள்ளூர்", lat: 13.1439, lon: 79.9089 },
    { id: "tiruvannamalai", nameEn: "Tiruvannamalai", nameTa: "திருவண்ணாமலை", lat: 12.2253, lon: 79.0747 },
    { id: "thiruvarur", nameEn: "Thiruvarur", nameTa: "திருவாரூர்", lat: 10.7661, lon: 79.6344 },
    { id: "vellore", nameEn: "Vellore", nameTa: "வேலூர்", lat: 12.9165, lon: 79.1325 },
    { id: "villupuram", nameEn: "Villupuram", nameTa: "விழுப்புரம்", lat: 11.9401, lon: 79.4861 },
    { id: "virudhunagar", nameEn: "Virudhunagar", nameTa: "விருதுநகர்", lat: 9.5872, lon: 77.9514 }
  ]
};
