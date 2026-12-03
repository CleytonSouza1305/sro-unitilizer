import { puppeteerService } from "../services/PuppeteerService"

export default class Import {
  static searchImport = async () => {
    const newTriagem = await puppeteerService.importTriagem()
  }
}