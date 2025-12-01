import { Storage, File } from "@google-cloud/storage";
import { Response } from "express";
import { randomUUID } from "crypto";
import { Readable } from "stream";
import fs from "fs";
import path from "path";

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

// Local storage directory for development
const LOCAL_STORAGE_DIR = path.resolve(process.cwd(), "local-uploads");

// Ensure local storage directory exists
if (!fs.existsSync(LOCAL_STORAGE_DIR)) {
  fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true });
}

// Only initialize Storage client if running on Replit
// For local development, this will be null and we'll use local file storage
let _objectStorageClient: Storage | null = null;
let _useLocalStorage = false;

try {
  // Check if we're running on Replit by checking for Replit environment variables
  // If not on Replit, object storage won't be available (which is fine for local dev)
  if (process.env.REPL_ID || process.env.REPL_SLUG) {
    _objectStorageClient = new Storage({
      credentials: {
        audience: "replit",
        subject_token_type: "access_token",
        token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
        type: "external_account",
        credential_source: {
          url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
          format: {
            type: "json",
            subject_token_field_name: "access_token",
          },
        },
        universe_domain: "googleapis.com",
      },
      projectId: "",
    });
    console.log("Google Cloud Storage initialized for Replit");
  } else {
    _useLocalStorage = true;
    console.log("Not running on Replit - using local file storage for uploads");
    console.log(`Local uploads directory: ${LOCAL_STORAGE_DIR}`);
  }
} catch (error) {
  console.warn("Failed to initialize Google Cloud Storage:", error);
  console.warn("Falling back to local file storage");
  _useLocalStorage = true;
}

// Create a proxy that throws a helpful error if object storage is not available
export const objectStorageClient = new Proxy({} as Storage, {
  get(target, prop) {
    if (!_objectStorageClient) {
      // In production, if not on Replit, we'll use local storage fallback
      // This error should only occur if someone tries to use GCS methods directly
      if (process.env.NODE_ENV === "production" && !_useLocalStorage) {
        throw new Error("Object storage is not available. File uploads will use local storage. For production, consider setting up cloud storage (AWS S3, Google Cloud Storage, etc.).");
      }
      throw new Error("Object storage is not available. File uploads are only supported on Replit or with local storage fallback.");
    }
    return (_objectStorageClient as any)[prop];
  }
});

export class ObjectNotFoundError extends Error {
  constructor() {
    super("Object not found");
    this.name = "ObjectNotFoundError";
    Object.setPrototypeOf(this, ObjectNotFoundError.prototype);
  }
}

export class ObjectStorageService {
  constructor() {}

  getPublicObjectSearchPaths(): Array<string> {
    const pathsStr = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
    const paths = Array.from(
      new Set(
        pathsStr
          .split(",")
          .map((path) => path.trim())
          .filter((path) => path.length > 0)
      )
    );
    if (paths.length === 0) {
      throw new Error(
        "PUBLIC_OBJECT_SEARCH_PATHS not set. Create a bucket in 'Object Storage' " +
          "tool and set PUBLIC_OBJECT_SEARCH_PATHS env var (comma-separated paths)."
      );
    }
    return paths;
  }

  getPrivateObjectDir(): string {
    const dir = process.env.PRIVATE_OBJECT_DIR || "";
    if (!dir) {
      throw new Error(
        "PRIVATE_OBJECT_DIR not set. Create a bucket in 'Object Storage' " +
          "tool and set PRIVATE_OBJECT_DIR env var."
      );
    }
    return dir;
  }

  async searchPublicObject(filePath: string): Promise<File | null> {
    for (const searchPath of this.getPublicObjectSearchPaths()) {
      const fullPath = `${searchPath}/${filePath}`;

      const { bucketName, objectName } = parseObjectPath(fullPath);
      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(objectName);

      const [exists] = await file.exists();
      if (exists) {
        return file;
      }
    }

    return null;
  }

  async downloadObject(file: File | string, res: Response, cacheTtlSec: number = 3600) {
    try {
      if (typeof file === "string") {
        // Local file path
        const filePath = file;
        const stats = await fs.promises.stat(filePath);
        const mimeType = this.getMimeType(filePath);
        
        res.set({
          "Content-Type": mimeType,
          "Content-Length": stats.size,
          "Cache-Control": `public, max-age=${cacheTtlSec}`,
        });

        const stream = fs.createReadStream(filePath);
        stream.on("error", (err: Error) => {
          console.error("Stream error:", err);
          if (!res.headersSent) {
            res.status(500).json({ error: "Error streaming file" });
          }
        });
        stream.pipe(res);
      } else {
        // Object storage file
        const [metadata] = await file.getMetadata();
        res.set({
          "Content-Type": metadata.contentType || "application/octet-stream",
          "Content-Length": metadata.size,
          "Cache-Control": `public, max-age=${cacheTtlSec}`,
        });

        const stream = file.createReadStream();
        stream.on("error", (err: Error) => {
          console.error("Stream error:", err);
          if (!res.headersSent) {
            res.status(500).json({ error: "Error streaming file" });
          }
        });
        stream.pipe(res);
      }
    } catch (error) {
      console.error("Error downloading file:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Error downloading file" });
      }
    }
  }

  private getMimeType(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".webp": "image/webp",
      ".mp4": "video/mp4",
      ".webm": "video/webm",
      ".ogg": "video/ogg",
      ".mov": "video/quicktime",
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".xls": "application/vnd.ms-excel",
      ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };
    return mimeTypes[ext] || "application/octet-stream";
  }

  async getObjectEntityUploadURL(): Promise<string> {
    const privateObjectDir = this.getPrivateObjectDir();
    if (!privateObjectDir) {
      throw new Error(
        "PRIVATE_OBJECT_DIR not set. Create a bucket in 'Object Storage' " +
          "tool and set PRIVATE_OBJECT_DIR env var."
      );
    }

    const objectId = randomUUID();
    const fullPath = `${privateObjectDir}/uploads/${objectId}`;

    const { bucketName, objectName } = parseObjectPath(fullPath);

    return signObjectURL({
      bucketName,
      objectName,
      method: "PUT",
      ttlSec: 900,
    });
  }

  async uploadFile(file: any, folder: string = "uploads"): Promise<string> {
    const fileName = `${randomUUID()}-${file.originalname}`;
    
    if (_useLocalStorage) {
      // Use local file storage
      const folderDir = path.join(LOCAL_STORAGE_DIR, folder);
      if (!fs.existsSync(folderDir)) {
        fs.mkdirSync(folderDir, { recursive: true });
      }
      
      const filePath = path.join(folderDir, fileName);
      await fs.promises.writeFile(filePath, file.buffer);
      
      const publicUrl = `/objects/${folder}/${fileName}`;
      return publicUrl;
    }
    
    // Use object storage (Replit)
    const privateObjectDir = this.getPrivateObjectDir();
    const fullPath = `${privateObjectDir}/${folder}/${fileName}`;
    
    const { bucketName, objectName } = parseObjectPath(fullPath);
    const bucket = objectStorageClient.bucket(bucketName);
    const blob = bucket.file(objectName);
    
    const blobStream = blob.createWriteStream({
      metadata: {
        contentType: file.mimetype,
      },
    });

    return new Promise((resolve, reject) => {
      blobStream.on("error", (err: Error) => {
        reject(err);
      });

      blobStream.on("finish", () => {
        const publicUrl = `/objects/${folder}/${fileName}`;
        resolve(publicUrl);
      });

      blobStream.end(file.buffer);
    });
  }

  uploadStream(
    stream: Readable,
    originalFilename: string,
    mimeType: string,
    folder: string = "uploads"
  ): { promise: Promise<string>; abort: () => void } {
    const fileName = `${randomUUID()}-${originalFilename}`;
    
    if (_useLocalStorage) {
      // Use local file storage
      const folderDir = path.join(LOCAL_STORAGE_DIR, folder);
      if (!fs.existsSync(folderDir)) {
        fs.mkdirSync(folderDir, { recursive: true });
      }
      
      const filePath = path.join(folderDir, fileName);
      const writeStream = fs.createWriteStream(filePath);
      
      const promise = new Promise<string>((resolve, reject) => {
        writeStream.on("error", (err: Error) => {
          console.error("Local file write error:", err);
          reject(err);
        });

        writeStream.on("finish", () => {
          const publicUrl = `/objects/${folder}/${fileName}`;
          resolve(publicUrl);
        });

        stream.on("error", (err: Error) => {
          console.error("Input stream error:", err);
          writeStream.destroy();
          reject(err);
        });

        stream.pipe(writeStream);
      });

      const abort = () => {
        stream.unpipe(writeStream);
        writeStream.destroy();
        stream.resume(); // Drain the stream
        // Try to delete the partial file
        fs.unlink(filePath, () => {});
      };

      return { promise, abort };
    }
    
    // Use object storage (Replit)
    const privateObjectDir = this.getPrivateObjectDir();
    const fullPath = `${privateObjectDir}/${folder}/${fileName}`;
    
    const { bucketName, objectName } = parseObjectPath(fullPath);
    const bucket = objectStorageClient.bucket(bucketName);
    const blob = bucket.file(objectName);
    
    const blobStream = blob.createWriteStream({
      metadata: {
        contentType: mimeType,
      },
      resumable: false,
    });

    const promise = new Promise<string>((resolve, reject) => {
      blobStream.on("error", (err: Error) => {
        console.error("GCS upload stream error:", err);
        reject(err);
      });

      blobStream.on("finish", () => {
        const publicUrl = `/objects/${folder}/${fileName}`;
        resolve(publicUrl);
      });

      stream.on("error", (err: Error) => {
        console.error("Input stream error:", err);
        reject(err);
      });

      stream.pipe(blobStream);
    });

    const abort = () => {
      stream.unpipe(blobStream);
      blobStream.destroy();
      stream.resume(); // Drain the stream
    };

    return { promise, abort };
  }

  async getObjectEntityFile(objectPath: string): Promise<File | string> {
    if (!objectPath.startsWith("/objects/")) {
      throw new ObjectNotFoundError();
    }

    // Decode URL-encoded characters (like spaces encoded as %20)
    const decodedPath = decodeURIComponent(objectPath);
    
    const parts = decodedPath.slice(1).split("/");
    if (parts.length < 2) {
      throw new ObjectNotFoundError();
    }

    if (_useLocalStorage) {
      // Use local file storage
      const relativePath = parts.slice(1).join("/"); // Remove "objects" from path
      const filePath = path.join(LOCAL_STORAGE_DIR, relativePath);
      
      try {
        await fs.promises.access(filePath, fs.constants.F_OK);
        return filePath;
      } catch {
        throw new ObjectNotFoundError();
      }
    }

    // Use object storage (Replit)
    const entityId = parts.slice(1).join("/");
    let entityDir = this.getPrivateObjectDir();
    if (!entityDir.endsWith("/")) {
      entityDir = `${entityDir}/`;
    }
    const objectEntityPath = `${entityDir}${entityId}`;
    const { bucketName, objectName } = parseObjectPath(objectEntityPath);
    const bucket = objectStorageClient.bucket(bucketName);
    const objectFile = bucket.file(objectName);
    const [exists] = await objectFile.exists();
    if (!exists) {
      throw new ObjectNotFoundError();
    }
    return objectFile;
  }
}

function parseObjectPath(path: string): {
  bucketName: string;
  objectName: string;
} {
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  const pathParts = path.split("/");
  if (pathParts.length < 3) {
    throw new Error("Invalid path: must contain at least a bucket name");
  }

  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join("/");

  return {
    bucketName,
    objectName,
  };
}

async function signObjectURL({
  bucketName,
  objectName,
  method,
  ttlSec,
}: {
  bucketName: string;
  objectName: string;
  method: "GET" | "PUT" | "DELETE" | "HEAD";
  ttlSec: number;
}): Promise<string> {
  const request = {
    bucket_name: bucketName,
    object_name: objectName,
    method,
    expires_at: new Date(Date.now() + ttlSec * 1000).toISOString(),
  };
  const response = await fetch(
    `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    }
  );
  if (!response.ok) {
    throw new Error(
      `Failed to sign object URL, errorcode: ${response.status}, ` +
        `make sure you're running on Replit`
    );
  }

  const { signed_url: signedURL } = await response.json();
  return signedURL;
}
