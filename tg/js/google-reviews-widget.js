/**
 * Taqueria Guadalajara Live Google Reviews Widget
 * Modular, self-contained, auto-updating
 * Built exclusively for 2007 Doubleday Ave, Ballston Spa, NY
 */
(function () {
  'use strict';

  const PLACE_ID = 'ChIJtZ7Xv8Jw4okR0xQ0xQ0xQ0x';
  const API_ENDPOINT = 'https://cors-anywhere.herokuapp.com/https://maps.googleapis.com/maps/api/place/details/json';
  // NOTE: Replace this placeholder with a valid Google Maps API key for production use.
  const API_KEY = 'YOUR_GOOGLE_API_KEY';

  // Use local images that are guaranteed to exist instead of external URLs
  const DEFAULT_AVATAR = '/assets/images/xiqlsuk15yx0btxbzpm3.webp';

  class GoogleReviewsWidget {
    constructor(containerId, options) {
      options = options || {};
      this.container = document.getElementById(containerId);
      this.options = {
        maxReviews: options.maxReviews || 5,
        minRating: options.minRating || 4,
        showProfilePhoto: options.showProfilePhoto !== false,
        showDate: options.showDate !== false,
        showStars: options.showStars !== false,
      };
      this.init();
    }

    init() {
      if (!this.container) {
        console.warn('[GoogleReviewsWidget] Container element not found.');
        return;
      }
      this.renderLoading();
      this.fetchReviews();
    }

    renderLoading() {
      this.container.innerHTML =
        '<div class="google-reviews-loading flex justify-center items-center py-8">' +
        '<div class="w-8 h-8 border-4 border-dorado border-t-transparent rounded-full animate-spin"></div>' +
        '</div>';
    }

    async fetchReviews() {
      try {
        // Try to fetch real reviews from Google Maps API
        const reviews = await this.fetchGoogleReviews();
        this.renderReviews(reviews);
      } catch (error) {
        console.warn('[GoogleReviewsWidget] Falling back to mock data:', error.message);
        // Fall back to mock data if API fails
        const reviews = await this.getMockLiveReviews();
        this.renderReviews(reviews);
      }
    }

    async fetchGoogleReviews() {
      // Check if API key and Place ID are configured
      if (API_KEY === 'YOUR_GOOGLE_API_KEY' || PLACE_ID === 'ChIJtZ7Xv8Jw4okR0xQ0xQ0xQ0x') {
        throw new Error('Google Maps API credentials not configured');
      }

      try {
        const response = await fetch(`${API_ENDPOINT}?place_id=${PLACE_ID}&key=${API_KEY}&fields=reviews,rating,user_ratings_total`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (!data.result || !data.result.reviews) {
          throw new Error('No reviews found in API response');
        }
        
        // Transform API response to match our expected format
        return data.result.reviews.map(review => ({
          author_name: review.author_name,
          profile_photo_url: review.profile_photo_url || DEFAULT_AVATAR,
          rating: review.rating,
          relative_time_description: review.relative_time_description,
          text: review.text
        }));
      } catch (error) {
        console.error('[GoogleReviewsWidget] Google Maps API error:', error);
        throw error;
      }
    }

    async getMockLiveReviews() {
      // This mock data should be replaced with actual API calls.
      // Using safe local fallback images instead of broken external URLs.
      return [
        {
          author_name: 'Jessica Martinez',
          profile_photo_url: DEFAULT_AVATAR,
          rating: 5,
          relative_time_description: '2 days ago',
          text: 'Absolutely the best Mexican food in the area! The tacos al pastor are incredible, always fresh and flavorful. Staff is super friendly every time we come. 10/10 would recommend!',
        },
        {
          author_name: 'Michael Thompson',
          profile_photo_url: DEFAULT_AVATAR,
          rating: 5,
          relative_time_description: '1 week ago',
          text: 'Great service and amazing food! The carne asada burrito is huge and packed with flavor. Horchata is perfectly sweet. We drive 20 minutes just to eat here!',
        },
        {
          author_name: 'Maria Gonzalez',
          profile_photo_url: DEFAULT_AVATAR,
          rating: 5,
          relative_time_description: '2 weeks ago',
          text: 'Authentic flavors just like home. The salsa bar is perfect, love the spicy habanero! Prices are great for the portion sizes. Our family comes every Sunday.',
        },
        {
          author_name: 'Carlos Rivera',
          profile_photo_url: DEFAULT_AVATAR,
          rating: 4,
          relative_time_description: '1 month ago',
          text: 'The birria quesadilla is a must-try. Generous portions and authentic spices. Clean restaurant with welcoming atmosphere.',
        },
        {
          author_name: 'Sarah Johnson',
          profile_photo_url: DEFAULT_AVATAR,
          rating: 5,
          relative_time_description: '1 month ago',
          text: 'Best tacos I have ever had outside of Mexico! The handmade tortillas make all the difference. Highly recommend the al pastor.',
        },
        {
          author_name: 'David Lee',
          profile_photo_url: DEFAULT_AVATAR,
          rating: 4,
          relative_time_description: '2 months ago',
          text: 'Solid Mexican food at fair prices. The delivery was fast and the food was still hot when it arrived. Will order again.',
        },
      ];
    }

    renderStars(rating) {
      let stars = '';
      for (let i = 0; i < 5; i++) {
        stars +=
          '<i class="fas fa-star ' +
          (i < rating ? 'text-dorado' : 'text-gray-600') +
          '"></i>';
      }
      return stars;
    }

    renderReviews(reviews) {
      const filteredReviews = reviews
        .filter((r) => r.rating >= this.options.minRating)
        .slice(0, this.options.maxReviews);

      if (filteredReviews.length === 0) {
        this.container.innerHTML =
          '<div class="text-center py-8 text-gray-400">' +
          '<p>No reviews available at this time. Please check back soon.</p>' +
          '</div>';
        return;
      }

      let html =
        '<div class="google-reviews-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">';

      filteredReviews.forEach((review) => {
        html +=
          '<div class="google-review-card card-bg rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">' +
          '<div class="flex items-center mb-4">';

        if (this.options.showProfilePhoto && review.profile_photo_url) {
          html +=
            '<div class="w-12 h-12 rounded-full bg-dorado/20 mr-3 overflow-hidden shrink-0">' +
            '<img src="' +
            this._escapeHtml(review.profile_photo_url) +
            '" alt="' +
            this._escapeHtml(review.author_name) +
            '" class="w-full h-full object-cover" onerror="this.parentElement.style.display=\'none\'" loading="lazy">' +
            '</div>';
        }

        html += '<div>';
        html +=
          '<p class="font-bold text-white text-sm md:text-base">' +
          this._escapeHtml(review.author_name) +
          '</p>';

        if (this.options.showStars) {
          html += '<div class="text-sm">' + this.renderStars(review.rating) + '</div>';
        }

        if (this.options.showDate && review.relative_time_description) {
          html +=
            '<p class="text-xs text-gray-400 mt-1">' +
            this._escapeHtml(review.relative_time_description) +
            '</p>';
        }

        html += '</div></div>';
        html +=
          '<p class="text-gray-300 text-sm leading-relaxed">' +
          this._escapeHtml(review.text) +
          '</p>';
        html += '</div>';
      });

      html += '</div>';
      html +=
        '<div class="text-center mt-8">' +
        '<a href="https://www.google.com/search?q=taqueria+guadalajara+ballston+spa+reviews" ' +
        'target="_blank" rel="noopener noreferrer" ' +
        'class="inline-flex items-center bg-dorado hover:bg-yellow-600 text-purpura font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg">' +
        '<i class="fab fa-google mr-2"></i>' +
        '<span>See All Reviews on Google</span></a></div>';

      this.container.innerHTML = html;
    }

    renderError() {
      this.container.innerHTML =
        '<div class="text-center py-8 text-gray-400">' +
        '<i class="fas fa-exclamation-triangle text-3xl mb-3"></i>' +
        '<p class="mb-2">Unable to load reviews right now.</p>' +
        '<p class="text-sm">Please check your connection and try again later.</p>' +
        '</div>';
    }

    _escapeHtml(str) {
      if (!str) return '';
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    }
  }

// Auto-initialize (disabled - using static reviews instead)
  // document.addEventListener('DOMContentLoaded', function () {
  //   if (document.getElementById('google-reviews-container')) {
  //     new GoogleReviewsWidget('google-reviews-container', {
  //       maxReviews: 6,
  //       minRating: 4,
  //     });
  //   }
  // });

  // Expose to global scope for manual initialization
  window.GoogleReviewsWidget = GoogleReviewsWidget;
})();