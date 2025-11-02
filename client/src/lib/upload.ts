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
