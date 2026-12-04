// Disponibilidade - Busca de horários livres para agendamento
document.addEventListener('DOMContentLoaded', () => {
  const dataInput = document.getElementById('data_agendamento');
  const horaSelect = document.getElementById('hora_agendamento');
  const submitBtn = document.getElementById('submit-btn');
  const servicoIdInput = document.querySelector('input[name="servico_id"]');
  
  if (!dataInput || !horaSelect) return;
  
  const servicoId = servicoIdInput?.value;
  
  if (!servicoId) {
    console.warn('[disponibilidade] servico_id não encontrado');
    return;
  }
  
  let debounceTimer = null;
  const DEBOUNCE_MS = 300;
  
  async function fetchSlots(data) {
    try {
      const response = await fetch('/api/disponibilidade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('input[name="_csrf"]')?.value || ''
        },
        body: JSON.stringify({ data, servico_id: parseInt(servicoId, 10) })
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.mensagem || 'Erro ao buscar horários');
      }
      
      return await response.json();
    } catch (e) {
      console.error('[disponibilidade] Erro:', e);
      throw e;
    }
  }
  
  function renderSlots(slots) {
    const currentValue = horaSelect.value;
    horaSelect.innerHTML = '<option value="">Selecione um horário</option>';
    
    if (!slots || slots.length === 0) {
      horaSelect.innerHTML = '<option value="">Nenhum horário disponível</option>';
      horaSelect.disabled = true;
      return;
    }
    
    const hasAvailable = slots.some(s => s.disponivel);
    
    if (!hasAvailable) {
      horaSelect.innerHTML = '<option value="">Todos os horários ocupados</option>';
      horaSelect.disabled = true;
      return;
    }
    
    slots.forEach(slot => {
      const option = document.createElement('option');
      option.value = slot.hora;
      option.textContent = slot.hora;
      option.disabled = !slot.disponivel;
      if (!slot.disponivel) option.textContent += ' (indisponível)';
      horaSelect.appendChild(option);
    });
    
    horaSelect.disabled = false;
    
    if (currentValue && slots.some(s => s.hora === currentValue && s.disponivel)) {
      horaSelect.value = currentValue;
    }
  }
  
  function showError(message) {
    horaSelect.innerHTML = '<option value="">Erro ao carregar horários</option>';
    horaSelect.disabled = true;
    console.error('[disponibilidade]', message);
  }
  
  async function loadSlots(data) {
    if (!data) {
      horaSelect.innerHTML = '<option value="">Selecione uma data primeiro</option>';
      horaSelect.disabled = true;
      return;
    }
    
    // Valida se a data não é no passado
    const today = new Date().toISOString().split('T')[0];
    if (data < today) {
      horaSelect.innerHTML = '<option value="">Data não pode ser no passado</option>';
      horaSelect.disabled = true;
      return;
    }
    
    horaSelect.innerHTML = '<option value="">Carregando horários...</option>';
    horaSelect.disabled = true;
    
    try {
      const result = await fetchSlots(data);
      renderSlots(result.slots);
    } catch (e) {
      showError(e.message);
    }
  }
  
  // Debounced change handler
  dataInput.addEventListener('change', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      loadSlots(dataInput.value);
    }, DEBOUNCE_MS);
  });
  
  // Also load on focus if date already selected
  dataInput.addEventListener('focus', () => {
    if (dataInput.value && horaSelect.options.length <= 1) {
      loadSlots(dataInput.value);
    }
  });
  
  // Form validation: disable submit if no time selected
  const form = document.getElementById('booking-form');
  if (form && submitBtn) {
    function resetSubmitBtn() {
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn-text').style.display = '';
      submitBtn.querySelector('.btn-loading').hidden = true;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!horaSelect.value || horaSelect.disabled) {
        resetSubmitBtn();
        horaSelect.focus();
        horaSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
        utils.showToast('Por favor, selecione um horário disponível', 'error');
        return;
      }

      if (!form.checkValidity()) {
        utils.showToast('Preencha todos os campos obrigatórios', 'error');
        return;
      }

      const dados = {
        servico_id: parseInt(servicoId, 10),
        nome_cliente: form.elements.nome_cliente.value.trim(),
        telefone_cliente: form.elements.telefone_cliente.value.trim(),
        email_cliente: form.elements.email_cliente.value.trim(),
        data_agendamento: dataInput.value,
        hora_agendamento: horaSelect.value,
        observacoes: form.elements.observacoes.value.trim()
      };

      try {
        const response = await fetch('/agendamentos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(dados)
        });
        const result = await response.json().catch(() => ({}));

        if (response.ok) {
          window.location.href = `/agendamentos/${result.id}/confirmacao`;
          return;
        }

        const detalhe = Object.values(result.detalhes || {}).flat()[0];
        utils.showToast(detalhe || result.mensagem || 'Erro ao agendar', 'error');
        resetSubmitBtn();
        if (response.status === 409) loadSlots(dataInput.value);
      } catch (err) {
        console.error('[disponibilidade] Erro ao agendar:', err);
        utils.showToast('Erro ao agendar. Tente novamente.', 'error');
        resetSubmitBtn();
      }
    });
    
    // Re-enable submit when time is selected
    horaSelect.addEventListener('change', () => {
      submitBtn.disabled = !horaSelect.value;
    });
  }
  
  // Initial load if date pre-filled
  if (dataInput.value) {
    loadSlots(dataInput.value);
  }
});