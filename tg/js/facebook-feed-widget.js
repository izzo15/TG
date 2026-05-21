/**
 * Taqueria Guadalajara Facebook Feed Widget
 * Uses official Facebook Page Plugin for reliable live feed
 * For https://www.facebook.com/arribataqueriaguadalajara/
 */
(function () {
  'use strict';

  class FacebookFeedWidget {
    constructor(containerId, options) {
      options = options || {};
      this.container = document.getElementById(containerId);
      this.options = {
        width: options.width || '',
        height: options.height || 500,
        hideCover: options.hideCover !== false,
        showFacepile: options.showFacepile !== false,
        smallHeader: options.smallHeader !== false,
        adaptContainerWidth: options.adaptContainerWidth !== false,
      };
      this.init();
    }

    init() {
      if (!this.container) {
        console.warn('[FacebookFeedWidget] Container element not found.');
        return;
      }
      this.loadFacebookSDK();
      this.renderPlugin();
    }

    loadFacebookSDK() {
      // Load Facebook SDK asynchronously
      if (document.getElementById('facebook-jssdk')) return;

      const js = document.createElement('script');
      js.id = 'facebook-jssdk';
      js.src = 'https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v12.0';
      js.async = true;
      document.body.appendChild(js);
    }

    renderPlugin() {
      // Clear container and insert Facebook Page Plugin
      this.container.innerHTML = `
        <div class="fb-page" 
          data-href="https://www.facebook.com/arribataqueriaguadalajara/"
          data-tabs="timeline"
          data-width="${this.options.width}"
          data-height="${this.options.height}"
          data-small-header="${this.options.smallHeader}"
          data-adapt-container-width="${this.options.adaptContainerWidth}"
          data-hide-cover="${this.options.hideCover}"
          data-show-facepile="${this.options.showFacepile}">
          <blockquote cite="https://www.facebook.com/arribataqueriaguadalajara/" 
            class="fb-xfbml-parse-ignore">
            <a href="https://www.facebook.com/arribataqueriaguadalajara/">Taqueria Guadalajara</a>
          </blockquote>
        </div>
      `;
    }
  }

// Auto-initialize
  document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('facebook-feed-container')) {
      new FacebookFeedWidget('facebook-feed-container', {
        width: 500,
        height: 300,
        hideCover: true,
        showFacepile: false,
        smallHeader: true,
        adaptContainerWidth: true,
      });
    }
  });

  // Expose to global scope for manual initialization
  window.FacebookFeedWidget = FacebookFeedWidget;
})();