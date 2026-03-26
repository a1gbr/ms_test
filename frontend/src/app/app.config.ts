import { ApplicationConfig, provideBrowserGlobalErrorListeners, LOCALE_ID } from "@angular/core";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { provideRouter } from "@angular/router";
import { registerLocaleData } from "@angular/common";
import localePtBr from "@angular/common/locales/pt";
import { routes } from "./app.routes";
import { authInterceptor } from "./interceptors/auth.interceptor";

registerLocaleData(localePtBr, "pt-BR");

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(routes),
    { provide: LOCALE_ID, useValue: "pt-BR" },
  ],
};
