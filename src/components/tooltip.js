/**
 * Tooltip component - shows country name on hover
 */

export class TooltipComponent {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.visible = false;
    }

    /**
     * Show tooltip with text at position
     */
    show(text, x, y) {
        this.container.textContent = text;
        this.container.style.left = `${x + 15}px`;
        this.container.style.top = `${y + 15}px`;
        this.container.classList.add('visible');
        this.visible = true;
    }

    /**
     * Hide tooltip
     */
    hide() {
        this.container.classList.remove('visible');
        this.visible = false;
    }

    /**
     * Update tooltip position
     */
    updatePosition(x, y) {
        if (this.visible) {
            this.container.style.left = `${x + 15}px`;
            this.container.style.top = `${y + 15}px`;
        }
    }
}
