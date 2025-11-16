import { Injectable, OnModuleDestroy } from '@nestjs/common';
import * as puppeteer from 'puppeteer';

@Injectable()
export class StocksService implements OnModuleDestroy {
  private browser: puppeteer.Browser;

  async getStockData(ticker: string) {
    // Inicializa o browser só quando precisar
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
    }

    const page = await this.browser.newPage();
    const url = `https://statusinvest.com.br/acoes/${ticker.toLowerCase()}`;

    await page.goto(url, {
      waitUntil: 'networkidle2', // garante que o JS carregou
      timeout: 60000,
    });

    // Extrair dados direto do DOM renderizado
    const result = await page.evaluate(() => {
      const getText = (selector: string) =>
        document.querySelector(selector)?.textContent?.trim() || '';

      return {
        variation: getText('[data-item="variation_F"]'),
        dayValue: getText('[data-item="dayValue_F"]'),
        profitabilityPercent: getText('[data-item="profitabilityPercent_F"]'),
        profitabilityValue: getText('[data-item="profitabilityValue_F"]'),
      };
    });

    await page.close();

    return {
      ticker: ticker.toUpperCase(),
      ...result,
    };
  }

  // Fecha o browser ao encerrar o módulo
  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.close();
    }
  }
}
