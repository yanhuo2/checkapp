import "express";
import "express-session";
import { ImportSessionBatch } from "../../excel-import-v2/models/import-session-batch.model";

declare module 'express-session' {
  interface Session {
    user?: {
      id: number;
      userName: string;
    };
    lastImportBatch?: ImportSessionBatch;
  }
}

declare module 'express' {
  interface Request {
    session: import('express-session').Session;
  }
}
