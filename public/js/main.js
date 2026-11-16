// Main JavaScript for public pages
document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const navList = document.querySelector('.nav-list');
  
  if (mobileToggle && navList) {
    mobileToggle.addEventListener('click', () => {
      const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !expanded);
      navList.classList.toggle('open');
    });
    
    // Close menu when clicking a link
    navList.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.setAttribute('aria-expanded', 'false');
        navList.classList.remove('open');
      });
    });
  }
  
  // Flash message auto-dismiss
  document.querySelectorAll('.flash').forEach(flash => {
    setTimeout(() => {
      flash.style.opacity = '0';
      flash.style.transform = 'translateY(-10px)';
      setTimeout(() => flash.remove(), 300);
    }, 5000);
  });
  
  // Form validation enhancement
  document.querySelectorAll('form[novalidate]').forEach(form => {
    form.addEventListener('submit', (e) => {
      if (!form.checkValidity()) {
        e.preventDefault();
        e.stopPropagation();
      }
      form.classList.add('was-validated');
    });
    
    // Real-time validation
    form.querySelectorAll('input, select, textarea').forEach(input => {
      input.addEventListener('blur', () => {
        if (input.checkValidity()) {
          input.classList.remove('input-error');
        } else {
          input.classList.add('input-error');
        }
      });
      
      input.addEventListener('input', () => {
        if (input.classList.contains('input-error') && input.checkValidity()) {
          input.classList.remove('input-error');
        }
      });
    });
  });
  
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.focus({ preventScroll: true });
      }
    });
  });
  
  // Loading states for buttons
  document.querySelectorAll('.btn[type="submit"]').forEach(btn => {
    const form = btn.closest('form');
    if (form) {
      form.addEventListener('submit', () => {
        if (form.checkValidity()) {
          btn.disabled = true;
          const textSpan = btn.querySelector('.btn-text');
          const loadingSpan = btn.querySelector('.btn-loading');
          if (textSpan) textSpan.style.display = 'none';
          if (loadingSpan) loadingSpan.hidden = false;
        }
      });
    }
  });
  
  // Phone input mask
  document.querySelectorAll('input[type="tel"]').forEach(input => {
    input.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 11) value = value.slice(0, 11);
      
      if (value.length <= 10) {
        value = value.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
      } else {
        value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
      }
      e.target.value = value;
    });
  });
  
  // Close dropdowns when clicking outside
  document.addEventListener('click', (e) => {
    document.querySelectorAll('.actions-dropdown:not([hidden])').forEach(dropdown => {
      if (!dropdown.closest('.actions-menu').contains(e.target)) {
        dropdown.hidden = true;
      }
    });
  });
  
  // Toggle dropdown
  document.querySelectorAll('.btn-action').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const dropdown = btn.nextElementSibling;
      document.querySelectorAll('.actions-dropdown:not([hidden])').forEach(d => {
        if (d !== dropdown) d.hidden = true;
      });
      if (dropdown) dropdown.hidden = !dropdown.hidden;
    });
  });
  
  // Handle action items
  document.addEventListener('click', (e) => {
    const actionItem = e.target.closest('.action-item');
    if (!actionItem) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const dropdown = actionItem.closest('.actions-dropdown');
    if (dropdown) dropdown.hidden = true;
    
    const action = actionItem.dataset.action;
    const id = actionItem.dataset.id;
    
    // Emit custom event for page-specific handlers
    window.dispatchEvent(new CustomEvent('admin-action', { detail: { action, id } }));
  });
});

// Utility functions
window.utils = {
  formatCurrency: (value) => {
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  },
  
  formatDate: (dateStr) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-BR');
  },
  
  formatDateTime: (dateStr, timeStr) => {
    return new Date(`${dateStr}T${timeStr}`).toLocaleString('pt-BR');
  },
  
  showToast: (message, type = 'info') => {
    const toast = document.createElement('div');
    toast.className = `flash flash-${type}`;
    toast.style.position = 'fixed';
    toast.style.bottom = 'var(--space-6)';
    toast.style.right = 'var(--space-6)';
    toast.style.zIndex = 'var(--z-toast)';
    toast.style.maxWidth = '350px';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  },
  
  debounce: (fn, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  },
  
  throttle: (fn, limit) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn(...args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
};