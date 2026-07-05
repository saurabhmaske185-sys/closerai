import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

const config = JSON.parse(fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8"));
if (!getApps().length) {
  initializeApp({
    projectId: config.projectId,
  });
}
console.log(config.firestoreDatabaseId);
const db = getFirestore(config.firestoreDatabaseId);
