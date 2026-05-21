
// Facebook Photos Integration for Arriba Taqueria
class FacebookGallery {
    constructor() {
        this.pageId = 'arribataqueriaguadalajara';
        this.init();
    }

    init() {
        this.createGalleryHTML();
        this.showPlaceholderPhotos();
    }

    createGalleryHTML() {
        const container = document.createElement('div');
        container.id = 'facebook-gallery-container';
        container.innerHTML = `
            <div class="facebook-header">
                <h2>📸 Our Gallery</h2>
                <p>Follow us on <a href="https://www.facebook.com/arribataqueriaguadalajara/photos" target="_blank">Facebook</a></p>
            </div>
            <div id="facebook-gallery" class="gallery-grid"></div>
        `;
        this.addGalleryCSS();
        document.body.insertBefore(container, document.body.firstChild);
        this.galleryContainer = document.getElementById('facebook-gallery');
    }

    addGalleryCSS() {
        const css = `
            <style>
                #facebook-gallery-container {
                    font-family: Arial, sans-serif;
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 20px;
                }
                .facebook-header {
                    text-align: center;
                    margin-bottom: 30px;
                    background: linear-gradient(135deg, #d35400, #e67e22);
                    color: white;
                    padding: 30px;
                    border-radius: 15px;
                }
                .gallery-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                    gap: 20px;
                }
                .photo-item {
                    background: white;
                    border-radius: 10px;
                    padding: 40px 20px;
                    text-align: center;
                    font-weight: bold;
                    color: #2c3e50;
                    border: 3px solid #f39c12;
                }
            </style>
        `;
        document.head.insertAdjacentHTML('beforeend', css);
    }

    showPlaceholderPhotos() {
        const items = ['🌮 Tacos', '🥤 Drinks', '🎉 Events', '👨‍🍳 Kitchen', '🏆 Favorites', '🎊 Specials'];
        const photosHTML = items.map(item => `
            <div class="photo-item">${item}</div>
        `).join('');
        
        this.galleryContainer.innerHTML = photosHTML + `
            <div style="grid-column: 1 / -1; text-align: center; margin-top: 20px;">
                <a href="https://www.facebook.com/arribataqueriaguadalajara/photos" 
                   target="_blank" 
                   style="display: inline-block; background: #e67e22; color: white; padding: 12px 25px; text-decoration: none; border-radius: 25px; font-weight: bold;">
                   📸 View All Photos on Facebook
                </a>
            </div>
        `;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    new FacebookGallery();
});
