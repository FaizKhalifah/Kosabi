<template>
  <BaseCard>
    <form @submit.prevent="addBoardingHouse">
      <h2>Tambah Boarding House</h2>

      <!-- INFORMASI DASAR -->
      <section>
        <h3>Informasi Kostan</h3>

        <div class="form-group">
          <label>Nama Kostan</label>
          <input
            v-model.trim="name"
            type="text"
            placeholder="Nama kostan"
            required
          />
        </div>

        <div class="form-group">
          <label>Deskripsi</label>
          <textarea
            v-model.trim="description"
            placeholder="Deskripsi kostan"
            required
          ></textarea>
        </div>

        <div class="form-group">
          <label>Alamat</label>
          <input
            v-model.trim="address"
            type="text"
            placeholder="Alamat lengkap"
            required
          />
        </div>

        <div class="form-group">
          <label>Kota</label>
          <input v-model.trim="city" type="text" placeholder="Kota" required />
        </div>

        <div class="form-group">
          <label>Provinsi</label>
          <input
            v-model.trim="province"
            type="text"
            placeholder="Provinsi"
            required
          />
        </div>

        <div class="form-group">
          <label>Kode Pos</label>
          <input
            v-model.trim="postalCode"
            type="text"
            placeholder="Kode pos"
            required
          />
        </div>
      </section>

      <!-- KONTAK -->
      <section>
        <h3>Informasi Kontak</h3>

        <div class="form-group">
          <label>Email Kostan</label>
          <input
            v-model.trim="email"
            type="email"
            placeholder="email@example.com"
            required
          />
        </div>

        <div class="form-group">
          <label>Nomor Telepon</label>
          <input
            v-model.trim="phone"
            type="tel"
            placeholder="08xxxxxxxxxx"
            required
          />
        </div>
      </section>

      <!-- RULES -->
      <section>
        <h3>Aturan Kostan</h3>

        <div
          v-for="(rule, index) in rules"
          :key="'rule-' + index"
          class="dynamic-group"
        >
          <input
            v-model.trim="rules[index]"
            type="text"
            placeholder="Masukkan aturan"
          />

          <button
            type="button"
            class="remove-button"
            @click="removeRule(index)"
          >
            Hapus
          </button>
        </div>

        <button type="button" class="add-button" @click="addRule">
          + Tambah Aturan
        </button>
      </section>

      <!-- FACILITIES -->
      <section>
        <h3>Fasilitas Kostan</h3>

        <div
          v-for="(facility, index) in facilities"
          :key="'facility-' + index"
          class="dynamic-group"
        >
          <input
            v-model.trim="facilities[index]"
            type="text"
            placeholder="Masukkan fasilitas"
          />

          <button
            type="button"
            class="remove-button"
            @click="removeFacility(index)"
          >
            Hapus
          </button>
        </div>

        <button type="button" class="add-button" @click="addFacility">
          + Tambah Fasilitas
        </button>
      </section>

      <!-- LOCATION -->
      <section>
        <h3>Lokasi Kostan</h3>

        <p class="helper-text">
          Klik pada peta untuk menentukan lokasi boarding house.
        </p>

        <div class="map-container">
          <div ref="map" class="map"></div>
        </div>

        <div class="form-group">
          <label>Latitude</label>
          <input
            v-model.number="location.latitude"
            type="number"
            step="any"
            placeholder="-7.250445"
            required
          />
        </div>

        <div class="form-group">
          <label>Longitude</label>
          <input
            v-model.number="location.longitude"
            type="number"
            step="any"
            placeholder="112.768845"
            required
          />
        </div>
      </section>

      <!-- STATUS -->
      <section>
        <h3>Status Kostan</h3>

        <div class="form-group">
          <label>Status</label>

          <select v-model="status" required>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>
      </section>

      <!-- PHOTOS -->
      <section>
        <h3>Foto Kostan</h3>

        <div class="form-group">
          <label>Upload Foto Kostan</label>

          <input
            type="file"
            accept="image/*"
            multiple
            @change="handleImageUpload"
          />

          <p class="helper-text">
            Maksimal 10 foto. Format gambar JPG, PNG, atau WEBP.
          </p>
        </div>

        <div v-if="previewUrls.length > 0" class="preview-container">
          <div
            v-for="(url, index) in previewUrls"
            :key="url"
            class="preview-item"
          >
            <img :src="url" alt="Preview foto kostan" />

            <button
              type="button"
              class="remove-button"
              @click="removePhoto(index)"
            >
              Hapus
            </button>
          </div>
        </div>
      </section>

      <!-- FEEDBACK -->
      <p v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </p>

      <p v-if="successMessage" class="success-message">
        {{ successMessage }}
      </p>

      <!-- SUBMIT -->
      <button type="submit" class="submit-button" :disabled="isLoading">
        {{ isLoading ? "Menyimpan..." : "Tambah Boarding House" }}
      </button>
    </form>
  </BaseCard>
</template>

<style scoped src="style.css"></style>

<script src="script.js"></script>
