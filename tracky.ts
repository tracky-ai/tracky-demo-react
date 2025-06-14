import appsFlyer from 'react-native-appsflyer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

interface DeepLinkData {
  deep_link_value?: string;
  click_http_referrer?: string;
  isDeferred?: boolean;
}

class AppsFlyerWorker {
  private appsFlyerDevKey: string;
  private appleAppID: string;
  private log?: (message: string) => void;
  private deepLinkHandler?: (deepLinkValue: string) => void;

  constructor(appsFlyerDevKey: string, appleAppID: string) {
    this.appsFlyerDevKey = appsFlyerDevKey;
    this.appleAppID = appleAppID;
  }

  async start(
    log?: (message: string) => void,
    deepLinkHandler?: (deepLinkValue: string) => void
  ) {
    this.log = log;
    this.deepLinkHandler = deepLinkHandler;
    // Get or create customer user ID
    let customUserId = await AsyncStorage.getItem('customUserId');
    if (!customUserId) {
      customUserId = generateUUID();
      await AsyncStorage.setItem('customUserId', customUserId);
    }

    // Initialize AppsFlyer
    const initOptions = {
      devKey: this.appsFlyerDevKey,
      isDebug: __DEV__,
      appId: Platform.OS === 'ios' ? this.appleAppID : undefined,
      onInstallConversionDataListener: true,
      onDeepLinkListener: true,
      timeToWaitForATTUserAuthorization: 60,
    };
    console.log(initOptions)
    this.log?.('Start AppsFlyerLib');

      appsFlyer.initSdk(initOptions, () => {
        // Set up conversion data listener
        appsFlyer.onInstallConversionData((conversionInfo) => {
          this.onConversionDataSuccess(conversionInfo);
        });
        appsFlyer.onDeepLink((result) => {
          this.didResolveDeepLink(result);
        });
      },
      (error) => {
        this.log?.(`AppsFlyer init error: ${error}`);
      });
  }

  private onConversionDataSuccess(conversionInfo: any) {
    try {
      const jsonString = JSON.stringify(conversionInfo, null, 2);
      this.log?.(`onConversionDataSuccess: ${jsonString}`);
    } catch {
      this.log?.('onConversionDataSuccess: invalid data');
    }
  }

  private didResolveDeepLink(res: any) {
    const result = res?.data as DeepLinkData ?? {};
    this.log?.(`didResolveDeepLink: ${JSON.stringify(result) || '<nil>'}`)
    this.log?.(`didResolveDeepLink. result.click_http_referrer = ${result.click_http_referrer || '<nil>'}`);

    if (!result.deep_link_value) {
      this.log?.('[AFSDK] Deep link not found');
      return;
    }

    this.log?.('[AFSDK] Deep link found');

    const deepLinkStr = JSON.stringify(result);
    this.log?.(`[AFSDK] DeepLink data is: ${deepLinkStr}`);

    if (result.isDeferred) {
      this.log?.('[AFSDK] This is a deferred deep link');
    } else {
      this.log?.('[AFSDK] This is a direct deep link');
    }

    // Handle deep link value
    if (result.deep_link_value && result.deep_link_value !== '') {
      this.deepLinkHandler?.(result.deep_link_value);
    }
  }
}

export class Tracky {
  private appsFlyerWorker: AppsFlyerWorker;
  private websiteID: string;
  private log?: (message: string) => void;

  constructor(appsFlyerDevKey: string, appleAppID: string, websiteID: string) {
    this.appsFlyerWorker = new AppsFlyerWorker(appsFlyerDevKey, appleAppID);
    this.websiteID = websiteID;
  }

  async start(log?: (message: string) => void) {
    this.log = log;
    
    await this.appsFlyerWorker.start(log, async (deepLinkValue) => {
      this.log?.(`Tracky: deep link value = ${deepLinkValue}`);
      await this.trackInstall();
      await this.setDeepLinkValue(deepLinkValue);
    });
  }

  private async getDeepLinkValue(): Promise<string | null> {
    return await AsyncStorage.getItem('deepLinkValue');
  }

  private async setDeepLinkValue(value: string) {
    this.log?.(`setDeepLinkValue = ${value}`);
    await AsyncStorage.setItem('deepLinkValue', value);
  }

  private async trackEvent(
    deepLinkValue: string,
    eventName: string,
    params: Record<string, string> = {}
  ) {
    let urlString = `https://tracky-ai-backend.onrender.com/v1/websites/${this.websiteID}/track/events/application?deep_link_value=${deepLinkValue}&event_name=${eventName}`;
    
    Object.entries(params).forEach(([key, value]) => {
      urlString += `&${key}=${value}`;
    });

    this.log?.(`Call event: ${urlString}`);

    try {
      const response = await fetch(urlString);
      const data = await response.text();
      this.log?.(`Event response:\n${data}`);
    } catch (error) {
      this.log?.(`Event error: ${error}`);
    }
  }

  async trackInstall() {
    const deepLinkValue = await this.getDeepLinkValue();
    if (deepLinkValue) {
      await this.trackEvent(deepLinkValue, 'StartTrial');
    }
  }

  async trackPurchase(currency: string, value: string) {
    const deepLinkValue = await this.getDeepLinkValue();
    if (deepLinkValue) {
      await this.trackEvent(deepLinkValue, 'Purchase', {
        currency,
        value,
      });
    }
  }

  async trackAddToCart() {
    const deepLinkValue = await this.getDeepLinkValue();
    if (deepLinkValue) {
      await this.trackEvent(deepLinkValue, 'AddToCart');
    }
  }

  async trackStartTrial() {
    const deepLinkValue = await this.getDeepLinkValue();
    if (deepLinkValue) {
      await this.trackEvent(deepLinkValue, 'StartTrial');
    }
  }
}

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}