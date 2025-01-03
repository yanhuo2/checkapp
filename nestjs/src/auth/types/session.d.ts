import 'express';

declare module 'express-session' {
  interface Session {
    user?: {
      id: number;
      userName: string;
    };
  }
}

declare module 'express' {
  interface Request {
    session: Session;
  }
}
