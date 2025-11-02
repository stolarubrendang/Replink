export async function uploadFile(file: File, folder: string = "uploads"): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to upload file");
  }

  const data = await response.json();
  return data.url;
}

export async function uploadMultipleFiles(files: File[], folder: string = "uploads"): Promise<string[]> {
  const uploads = files.map(file => uploadFile(file, folder));
  return Promise.all(uploads);
}

export async function uploadVideo(
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> {
  const formData = new FormData();
  formData.append("video", file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Track upload progress
    if (onProgress) {
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          onProgress(progress);
        }
      });
    }

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(data.url);
        } catch (error) {
          reject(new Error("Failed to parse video upload response"));
        }
      } else {
        try {
          const error = JSON.parse(xhr.responseText);
          reject(new Error(error.message || "Failed to upload video"));
        } catch {
          reject(new Error("Failed to upload video"));
        }
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error during video upload"));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Video upload cancelled"));
    });

    xhr.open("POST", "/api/upload/video");
    xhr.withCredentials = true;
    xhr.send(formData);
  });
}
