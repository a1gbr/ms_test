import { ApplicationConfig, provideBrowserGlobalErrorListeners, LOCALE_ID } from "@angular/core";
import { provideHttpClient } from "@angular/common/http";
import { registerLocaleData } from "@angular/common";
import localePtBr from "@angular/common/locales/pt";

registerLocaleData(localePtBr, "pt-BR");

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: "pt-BR" },
  ],
};
