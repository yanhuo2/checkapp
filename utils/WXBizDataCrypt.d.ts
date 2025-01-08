declare module '../utils/WXBizDataCrypt' {
  class WXBizDataCrypt {
    constructor(appId: string, sessionKey: string);
    decryptData(encryptedData: string, iv: string): any;
  }

  export default WXBizDataCrypt;
}