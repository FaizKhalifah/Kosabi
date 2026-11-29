import BaseCard from "@/components/base/BaseCard.vue";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

// Fix default marker icon pada Leaflet + Vue bundler
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default {
  name: "AddBoardingHouseCard",

  components: {
    BaseCard,
  },

  data() {
    return {
      name: "",
      description: "",
      address: "",
      city: "",
      province: "",
      postalCode: "",
      email: "",
      phone: "",

      rules: [""],
      facilities: [""],

      location: {
        latitude: null,
        longitude: null,
      },

      status: "ACTIVE",

      photos: [],
      previewUrls: [],

      map: null,
      marker: null,

      isLoading: false,
      errorMessage: "",
      successMessage: "",
    };
  },

  mounted() {
    this.initializeMap();
  },

  beforeUnmount() {
    this.previewUrls.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  },

  methods: {
    initializeMap() {
      // Default map center: Malang
      const defaultLatitude = -7.9666;
      const defaultLongitude = 112.6326;

      this.map = L.map(this.$refs.map).setView(
        [defaultLatitude, defaultLongitude],
        13,
      );

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(this.map);

      // Click map to select location
      this.map.on("click", (event) => {
        this.setLocation(event.latlng.lat, event.latlng.lng);
      });
    },

    setLocation(latitude, longitude) {
      this.location.latitude = Number(latitude.toFixed(7));
      this.location.longitude = Number(longitude.toFixed(7));

      if (this.marker) {
        this.marker.setLatLng([latitude, longitude]);
      } else {
        this.marker = L.marker([latitude, longitude], {
          draggable: true,
        }).addTo(this.map);

        // Update coordinates when marker is dragged
        this.marker.on("dragend", (event) => {
          const position = event.target.getLatLng();

          this.location.latitude = Number(position.lat.toFixed(7));

          this.location.longitude = Number(position.lng.toFixed(7));
        });
      }

      this.map.setView([latitude, longitude], 16);
    },

    addRule() {
      this.rules.push("");
    },

    removeRule(index) {
      this.rules.splice(index, 1);
    },

    addFacility() {
      this.facilities.push("");
    },

    removeFacility(index) {
      this.facilities.splice(index, 1);
    },

    handleImageUpload(event) {
      const files = Array.from(event.target.files || []);

      this.errorMessage = "";

      if (files.length === 0) {
        return;
      }

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      // Validasi jumlah foto
      if (this.photos.length + files.length > 10) {
        this.errorMessage = "Maksimal 10 foto.";
        event.target.value = "";
        return;
      }

      // Validasi format dan ukuran
      for (const file of files) {
        if (!allowedTypes.includes(file.type)) {
          this.errorMessage = `Format file ${file.name} tidak didukung.`;
          event.target.value = "";
          return;
        }

        if (file.size > 5 * 1024 * 1024) {
          this.errorMessage = `Ukuran ${file.name} melebihi 5 MB.`;
          event.target.value = "";
          return;
        }
      }

      // Simpan file ke state
      this.photos = [...this.photos, ...files];

      // Buat preview
      const newPreviews = files.map((file) => URL.createObjectURL(file));

      this.previewUrls = [...this.previewUrls, ...newPreviews];

      console.log("Selected photos:", this.photos);
      console.log("Total photos:", this.photos.length);

      // Reset input supaya file yang sama bisa dipilih kembali
      event.target.value = "";
    },

    removePhoto(index) {
      URL.revokeObjectURL(this.previewUrls[index]);

      this.photos = this.photos.filter((_, i) => i !== index);

      this.previewUrls = this.previewUrls.filter((_, i) => i !== index);
    },

    validateForm() {
      if (!this.name || !this.email || !this.phone) {
        throw new Error("Nama, email, dan nomor telepon wajib diisi.");
      }

      const latitude = Number(this.location.latitude);
      const longitude = Number(this.location.longitude);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        throw new Error("Lokasi latitude/longitude tidak valid.");
      }

      if (this.rules.filter((rule) => rule.trim()).length === 0) {
        throw new Error("Tambahkan minimal satu aturan kostan.");
      }

      if (this.facilities.filter((facility) => facility.trim()).length === 0) {
        throw new Error("Tambahkan minimal satu fasilitas kostan.");
      }

      if (this.photos.length === 0) {
        throw new Error("Upload minimal satu foto kostan.");
      }

      if (this.photos.length > 10) {
        throw new Error("Maksimal 10 foto kostan.");
      }
    },

    async addBoardingHouse() {
      this.isLoading = true;
      this.errorMessage = "";
      this.successMessage = "";

      try {
        this.validateForm();

        const formData = new FormData();

        // Basic information
        formData.append("name", this.name);
        formData.append("description", this.description);
        formData.append("address", this.address);
        formData.append("city", this.city);
        formData.append("province", this.province);
        formData.append("postalCode", this.postalCode);
        formData.append("email", this.email);
        formData.append("phone", this.phone);

        // Rules array
        const parsedRules = this.rules
          .map((rule) => rule.trim())
          .filter(Boolean);

        formData.append("rules", JSON.stringify(parsedRules));

        // Facilities array
        const parsedFacilities = this.facilities
          .map((facility) => facility.trim())
          .filter(Boolean);

        formData.append("facilities", JSON.stringify(parsedFacilities));

        // Location object
        formData.append(
          "location",
          JSON.stringify({
            latitude: Number(this.location.latitude),
            longitude: Number(this.location.longitude),
          }),
        );
        // Status
        formData.append("status", this.status);

        // Multiple photos
        this.photos.forEach((photo) => {
          formData.append("photos", photo);
        });

        // Request backend
        const response = await fetch(
          "http://localhost:3001/api/boardingHouse/",
          {
            method: "POST",
            body: formData,
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Gagal menambahkan boarding house.");
        }

        this.successMessage = "Boarding house berhasil ditambahkan!";
        this.$router.push("/boardingHouses");
      } catch (error) {
        console.error("Error:", error);
        this.errorMessage = error.message;
      } finally {
        this.isLoading = false;
      }
    },
  },
};
