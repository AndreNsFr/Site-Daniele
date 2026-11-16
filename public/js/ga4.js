// Google Analytics 4 (GA4) - Inicialização e eventos personalizados
(function() {
  'use strict';
  
  const MEASUREMENT_ID = '<%= config.GA4_MEASUREMENT_ID || "" %>';
  
  if (!MEASUREMENT_ID || MEASUREMENT_ID === '') {
    console.log('[GA4] Measurement ID não configurado. Analytics desabilitado.');
    return;
  }
  
  // Verifica se gtag já está disponível
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  
  gtag('js', new Date());
  gtag('config', MEASUREMENT_ID, {
    send_page_view: true,
    anonymize_ip: true
  });
  
  // Função auxiliar para enviar eventos
  window.ga4Event = function(eventName, parameters = {}) {
    if (typeof gtag === 'function') {
      gtag('event', eventName, parameters);
    }
  };
  
  // Rastreamento de cliques em botões de agendamento
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ga4-event]');
    if (btn) {
      const eventName = btn.dataset.ga4Event;
      const params = {};
      
      try {
        if (btn.dataset.ga4Params) {
          Object.assign(params, JSON.parse(btn.dataset.ga4Params));
        }
      } catch (e) {
        console.warn('[GA4] Parâmetros inválidos:', btn.dataset.ga4Params);
      }
      
      window.ga4Event(eventName, params);
    }
  });
  
  // Rastreamento de formulários
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.dataset.ga4Event) {
      window.ga4Event(form.dataset.ga4Event, {
        form_id: form.id || form.name || 'unknown'
      });
    }
  });
  
  // Rastreamento de busca de disponibilidade
  const originalFetch = window.fetch;
  window.fetch = async function(...args) {
    const [url, options] = args;
    
    if (typeof url === 'string' && url.includes('/api/disponibilidade')) {
      const startTime = performance.now();
      try {
        const response = await originalFetch.apply(this, args);
        const duration = Math.round(performance.now() - startTime);
        
        window.ga4Event('search_availability', {
          service_id: options?.body ? JSON.parse(options.body).servico_id : null,
          date: options?.body ? JSON.parse(options.body).data : null,
          response_time_ms: duration,
          success: response.ok
        });
        
        return response;
      } catch (e) {
        window.ga4Event('search_availability', {
          error: true,
          response_time_ms: Math.round(performance.now() - startTime)
        });
        throw e;
      }
    }
    
    return originalFetch.apply(this, args);
  };
  
  // Rastreamento de agendamento concluído
  window.addEventListener('booking_confirmed', (e) => {
    window.ga4Event('booking_confirmed', {
      booking_id: e.detail?.id,
      service_id: e.detail?.servico_id,
      service_name: e.detail?.servico_nome,
      value: e.detail?.preco,
      currency: 'BRL'
    });
  });
  
  // Rastreamento de erro
  window.addEventListener('error', (e) => {
    window.ga4Event('exception', {
      description: e.message,
      fatal: false
    });
  });
  
  window.addEventListener('unhandledrejection', (e) => {
    window.ga4Event('exception', {
      description: e.reason?.message || 'Unhandled Promise Rejection',
      fatal: false
    });
  });
  
  // Enhanced ecommerce - view_item para serviços
  document.querySelectorAll('[data-service-id]').forEach(el => {
    const serviceId = el.dataset.serviceId;
    const serviceName = el.dataset.serviceName;
    const price = parseFloat(el.dataset.servicePrice || '0');
    
    if (serviceId && serviceName) {
      // Envia view_item quando o elemento entra na viewport
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            window.ga4Event('view_item', {
              items: [{
                item_id: serviceId,
                item_name: serviceName,
                price: price,
                currency: 'BRL',
                item_category: 'serviço'
              }]
            });
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      
      observer.observe(el);
    }
  });
  
  console.log('[GA4] Inicializado com Measurement ID:', MEASUREMENT_ID);
})();