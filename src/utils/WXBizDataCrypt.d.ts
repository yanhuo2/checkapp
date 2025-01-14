declare module 'WXBizDataCrypt' {
  export default class WXBizDataCrypt {
    constructor(appId: string, sessionKey: string);
    decryptData(encryptedData: string, iv: string): any;
  }
}
