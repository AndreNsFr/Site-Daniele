// Admin JavaScript
document.addEventListener('DOMContentLoaded', () => {

  // Helper to get CSRF token from meta tag
  function getCsrfToken() {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute('content') : '';
  }

  // Helper for fetch with CSRF and error handling
  async function fetchWithAuth(url, options = {}) {
    const headers = {
      'X-CSRF-Token': getCsrfToken(),
      'Accept': 'application/json',
      ...options.headers,
    };
    // Se o body é FormData, não define Content-Type (o navegador define multipart/form-data com boundary automaticamente)
    if (options.body instanceof FormData) {
      delete headers['Content-Type'];
    } else {
      headers['Content-Type'] = 'application/json';
    }
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // If session expired or forbidden, redirect to login
    if (response.status === 401 || response.status === 403) {
      window.location.href = '/admin/login';
      throw new Error('Sessão expirada');
    }

    return response;
  }

  function showError(msg) {
    if (typeof utils !== 'undefined' && utils.showToast) {
      utils.showToast(msg, 'error');
    } else {
      alert(msg);
    }
  }

  function showSuccess(msg) {
    if (typeof utils !== 'undefined' && utils.showToast) {
      utils.showToast(msg, 'success');
    } else {
      alert(msg);
    }
  }

  function escapeHtml(valor) {
    return String(valor ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function salvarConfiguracoes(entradas) {
    const responses = await Promise.all(entradas.map(([key, value]) =>
      fetchWithAuth(`/admin/configuracoes/${key}`, {
        method: 'PATCH',
        body: JSON.stringify({ valor: value }),
      })
    ));
    const falhas = responses.filter(r => !r.ok);
    if (falhas.length > 0) {
      const error = await falhas[0].json().catch(() => ({}));
      throw new Error(error.mensagem || 'Erro ao salvar configurações');
    }
  }

  // Modal handling
  const modals = document.querySelectorAll('.modal');

  // Safety: force-hide all modals on page load
  modals.forEach(m => { m.hidden = true; });

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      const firstInput = modal.querySelector('input, select, textarea');
      if (firstInput) setTimeout(() => firstInput.focus(), 100);
    }
  }
  
  function closeModal(modal) {
    modal.hidden = true;
    document.body.style.overflow = '';
    const form = modal.querySelector('form');
    if (form) form.reset();
  }

  // Expose globally for onclick handlers
  window.closeModal = closeModal;
  window.openModal = openModal;
  
  // Open modal buttons
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.modal);
    });
  });
  
  // Close modal
  document.querySelectorAll('.modal-close, .modal-overlay').forEach(el => {
    el.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal');
      if (modal) closeModal(modal);
    });
  });
  
  // ESC key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal:not([hidden])').forEach(closeModal);
    }
  });
  
  // Serviço form
  const servicoForm = document.getElementById('servico-form');
  const servicoModal = document.getElementById('servico-modal');
  
  if (servicoForm && servicoModal) {
    // Edit buttons
    document.querySelectorAll('.action-item[data-action="edit"]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        try {
          const response = await fetchWithAuth(`/admin/servicos/${id}`);
          if (response.ok) {
            const servico = await response.json();
            populateServicoForm(servico);
            openModal('servico-modal');
          } else {
            const error = await response.json();
            showError(error.mensagem || 'Erro ao carregar serviço');
          }
        } catch (e) {
          console.error('[admin] Erro ao carregar serviço:', e);
          showError('Erro ao carregar serviço');
        }
      });
    });
    
    // Activate/Deactivate
    document.querySelectorAll('.action-item[data-action="activate"], .action-item[data-action="deactivate"]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const novoStatus = action === 'activate';

        try {
          const response = await fetchWithAuth(`/admin/servicos/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ ativo: novoStatus }),
          });

          if (response.ok) {
            location.reload();
          } else {
            const error = await response.json();
            showError(error.mensagem || 'Erro ao alterar status');
          }
        } catch (e) {
          console.error('[admin] Erro ao alterar status:', e);
          showError('Erro ao alterar status');
        }
      });
    });
    
    function populateServicoForm(servico) {
          servicoForm.reset();
          document.getElementById('servico-id').value = servico.id;
          document.getElementById('servico-nome').value = servico.nome;
          document.getElementById('servico-preco').value = servico.preco;
          document.getElementById('servico-duracao').value = servico.duracao_minutos;
          document.getElementById('servico-intervalo').value = servico.intervalo_minutos || 15;
          document.getElementById('servico-descricao').value = servico.descricao || '';
          document.getElementById('servico-ativo').checked = servico.ativo;
          document.getElementById('servico-modal-title').textContent = 'Editar Serviço';
        }

        // Novo Serviço button
        const btnNovoServico = document.getElementById('btn-novo-servico');
        if (btnNovoServico) {
          btnNovoServico.addEventListener('click', () => {
            servicoForm.reset();
            document.getElementById('servico-id').value = '';
            document.getElementById('servico-modal-title').textContent = 'Novo Serviço';
            document.getElementById('servico-ativo').checked = true;
            openModal('servico-modal');
          });
        }

        // Cancel button in servico modal
        const btnCancelServico = document.getElementById('btn-cancel-servico');
        if (btnCancelServico) {
          // alert("AAAAAAAAAAAAAAAAAAAAAAAAAIIIIIIII")
          btnCancelServico.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeModal(servicoModal);
          });
        }

        servicoForm.addEventListener('submit', async (e) => {
          e.preventDefault();

          const id = document.getElementById('servico-id').value;
          const formData = new FormData(servicoForm);

          // Convert checkbox value to string
          formData.set('ativo', document.getElementById('servico-ativo').checked ? 'true' : 'false');

          try {
            const url = id ? `/admin/servicos/${id}` : '/admin/servicos';
            const method = id ? 'PATCH' : 'POST';

            const response = await fetchWithAuth(url, {
              method,
              body: formData
            });

            if (response.ok) {
              closeModal(servicoModal);
              location.reload();
            } else {
              const error = await response.json();
              showError(error.mensagem || 'Erro ao salvar serviço');
            }
          } catch (e) {
            console.error('[admin] Erro ao salvar serviço:', e);
            showError('Erro ao salvar serviço');
          }
        });
  }
  
  // Bloqueio form
  const bloqueioForm = document.getElementById('bloqueio-form');
  const bloqueioModal = document.getElementById('bloqueio-modal');
  
  if (bloqueioForm && bloqueioModal) {
    const tipoUnico = document.getElementById('tipo-unico');
    const tipoRecorrente = document.getElementById('tipo-recorrente');
    const campoDataUnica = document.getElementById('campo-data-unica');
    const campoDiaSemana = document.getElementById('campo-dia-semana');
    
    function toggleTipo() {
      if (tipoRecorrente.checked) {
        campoDataUnica.classList.add('hidden');
        campoDiaSemana.classList.remove('hidden');
        document.getElementById('bloqueio-data').required = false;
        document.getElementById('bloqueio-dia-semana').required = true;
      } else {
        campoDataUnica.classList.remove('hidden');
        campoDiaSemana.classList.add('hidden');
        document.getElementById('bloqueio-data').required = true;
        document.getElementById('bloqueio-dia-semana').required = false;
      }
    }
    
    tipoUnico.addEventListener('change', toggleTipo);
    tipoRecorrente.addEventListener('change', toggleTipo);

    const btnNovoBloqueio = document.getElementById('btn-novo-bloqueio');
    if (btnNovoBloqueio) {
      btnNovoBloqueio.addEventListener('click', () => {
        bloqueioForm.reset();
        toggleTipo();
        openModal('bloqueio-modal');
      });
    }
    
    document.querySelectorAll('.action-item[data-action="delete"]').forEach(btn => {
          btn.addEventListener('click', async () => {
            const id = btn.dataset.id;
            if (!confirm('Tem certeza que deseja excluir este bloqueio?')) return;

            try {
              const response = await fetchWithAuth(`/admin/horarios/bloqueados/${id}`, {
                method: 'DELETE',
              });

              if (response.ok) {
                location.reload();
              } else {
                const error = await response.json();
                showError(error.mensagem || 'Erro ao excluir bloqueio');
              }
            } catch (e) {
              console.error('[admin] Erro ao excluir bloqueio:', e);
              showError('Erro ao excluir bloqueio');
            }
          });
        });

        bloqueioForm.addEventListener('submit', async (e) => {
          e.preventDefault();

          const data = {
            motivo: document.getElementById('bloqueio-motivo').value,
            recorrente: document.getElementById('tipo-recorrente').checked
          };

          if (data.recorrente) {
            data.dia_semana = parseInt(document.getElementById('bloqueio-dia-semana').value, 10);
          } else {
            data.data = document.getElementById('bloqueio-data').value;
          }

          try {
            const response = await fetchWithAuth('/admin/horarios/bloqueados', {
              method: 'POST',
              body: JSON.stringify(data)
            });

            if (response.ok) {
              closeModal(bloqueioModal);
              location.reload();
            } else {
              const error = await response.json();
              showError(error.mensagem || 'Erro ao salvar bloqueio');
            }
          } catch (e) {
            console.error('[admin] Erro ao salvar bloqueio:', e);
            showError('Erro ao salvar bloqueio');
          }
        });
  }
  
  // Agendamento edit modal
  const editModal = document.getElementById('edit-modal');
  const editForm = document.getElementById('edit-form');
  
  if (editForm && editModal) {
    window.addEventListener('admin-action', (e) => {
      const { action, id } = e.detail;

      if (action === 'edit' || action === 'conclude' || action === 'cancel' || action === 'confirm' || action === 'no-show') {
        fetchWithAuth(`/admin/agendamentos/${id}`)
          .then(r => r.ok ? r.json() : Promise.reject(new Error('Agendamento não encontrado')))
          .then(ag => {
            if (ag) {
              document.getElementById('edit-id').value = ag.id;
              document.getElementById('edit-status').value = ag.status;
              document.getElementById('edit-observacoes').value = ag.observacoes || '';
              openModal('edit-modal');
            }
          })
          .catch(e => {
            console.error('[admin] Erro ao carregar agendamento:', e);
            showError('Erro ao carregar agendamento');
          });
      }
    });

    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const id = document.getElementById('edit-id').value;
      const data = {
        status: document.getElementById('edit-status').value,
        observacoes: document.getElementById('edit-observacoes').value
      };

      try {
        const response = await fetchWithAuth(`/admin/agendamentos/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data)
        });

        if (response.ok) {
          closeModal(editModal);
          location.reload();
        } else {
          const error = await response.json();
          showError(error.mensagem || 'Erro ao atualizar');
        }
      } catch (e) {
        console.error('[admin] Erro ao atualizar agendamento:', e);
        showError('Erro ao atualizar');
      }
    });
  }
  
  // Feedback actions
  window.addEventListener('admin-action', (e) => {
    const { action, id } = e.detail;
    
    if (action === 'publish' || action === 'unpublish') {
      const publicado = action === 'publish';
      
      fetchWithAuth(`/admin/feedbacks/${id}/publicar`, {
        method: 'PATCH',
        body: JSON.stringify({ publicado }),
      })
        .then(r => {
          if (r.ok) location.reload();
          else {
            r.json().then(err => showError(err.mensagem || 'Erro ao publicar feedback'));
          }
        })
        .catch(e => console.error('[admin] Erro ao publicar feedback:', e));
    }
    
    if (action === 'view') {
      fetchWithAuth(`/admin/feedbacks/${id}`)
        .then(r => r.ok ? r.json() : Promise.reject(new Error('Feedback não encontrado')))
        .then(f => {
          const content = document.getElementById('feedback-view-content');
          if (content) {
            content.innerHTML = `
              <dl class="feedback-view">
                <dt>Cliente</dt><dd>${escapeHtml(f.nome_cliente)}</dd>
                <dt>Serviço</dt><dd>${escapeHtml(f.servico_nome || '—')}</dd>
                <dt>Data do atendimento</dt><dd>${f.data_agendamento ? escapeHtml(f.data_agendamento.split('-').reverse().join('/')) : '—'}</dd>
                <dt>Nota</dt><dd>
                  <div class="rating-display">
                    ${[1,2,3,4,5].map(i => `<svg class="star ${i <= f.nota ? 'filled' : ''}" viewBox="0 0 24 24" fill="${i <= f.nota ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`).join('')}
                    <span class="rating-number">${escapeHtml(f.nota)}</span>
                  </div>
                </dd>
                <dt>Comentário</dt><dd>${escapeHtml(f.comentario || '(sem comentário)')}</dd>
                <dt>Status</dt><dd><span class="status-badge ${f.publicado ? 'status-publicado' : 'status-pendente'}">${f.publicado ? 'Publicado' : 'Pendente'}</span></dd>
                <dt>Criado em</dt><dd>${new Date(f.criado_em).toLocaleString('pt-BR')}</dd>
                ${f.publicado_em ? `<dt>Publicado em</dt><dd>${new Date(f.publicado_em).toLocaleString('pt-BR')}</dd>` : ''}
              </dl>
            `;
            openModal('feedback-view-modal');
          }
        })
        .catch(e => {
          console.error('[admin] Erro ao carregar feedback:', e);
          showError('Erro ao carregar feedback');
        });
    }
  });
  
  // Feedback form
  const feedbackForm = document.getElementById('feedback-form');
  const feedbackModal = document.getElementById('feedback-modal');
  
  if (feedbackForm && feedbackModal) {
    const btnNovoFeedback = document.getElementById('btn-novo-feedback');
    if (btnNovoFeedback) {
      btnNovoFeedback.addEventListener('click', () => {
        feedbackForm.reset();
        openModal('feedback-modal');
      });
    }

    const feedbackAgendamento = document.getElementById('feedback-agendamento');
    feedbackAgendamento.addEventListener('change', () => {
      const opcao = feedbackAgendamento.selectedOptions[0];
      document.getElementById('feedback-nome').value = opcao?.dataset.nome || '';
    });

    feedbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!feedbackForm.checkValidity()) {
        showError('Preencha agendamento, nome e nota');
        return;
      }
      
      const data = {
        agendamento_id: parseInt(document.getElementById('feedback-agendamento').value, 10),
        nome_cliente: document.getElementById('feedback-nome').value,
        nota: parseInt(document.querySelector('input[name="nota"]:checked')?.value || '0', 10),
        comentario: document.getElementById('feedback-comentario').value,
        publicado: document.getElementById('feedback-publicado').checked
      };
      
      try {
        const response = await fetchWithAuth('/admin/feedbacks', {
          method: 'POST',
          body: JSON.stringify(data)
        });

        if (response.ok) {
          closeModal(feedbackModal);
          location.reload();
        } else {
          const error = await response.json();
          showError(error.mensagem || 'Erro ao salvar feedback');
        }
      } catch (e) {
        console.error('[admin] Erro ao salvar feedback:', e);
        showError('Erro ao salvar feedback');
      }
    });
  }
  
  // Horarios form
  const horariosForm = document.getElementById('horarios-form');
  if (horariosForm) {
    horariosForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const entradas = [...new FormData(horariosForm).entries()].filter(([key]) => key !== '_csrf');

      try {
        await salvarConfiguracoes(entradas);
        showSuccess('Configurações salvas com sucesso');
      } catch (e) {
        console.error('[admin] Erro ao salvar configurações:', e);
        showError(e.message || 'Erro ao salvar configurações');
      }
    });
  }

  // LGPD forms
  const lgpdExportForm = document.getElementById('lgpd-export-form');
  const lgpdDeleteForm = document.getElementById('lgpd-delete-form');
  const lgpdResultModal = document.getElementById('lgpd-result-modal');

  if (lgpdExportForm) {
    lgpdExportForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('lgpd-email-export').value;

      try {
        const response = await fetchWithAuth(`/admin/lgpd/exportar/${encodeURIComponent(email)}`);
        const data = await response.json();

        const body = document.getElementById('lgpd-result-body');
        if (body) {
          body.innerHTML = `
            <pre style="max-height: 400px; overflow: auto;">${escapeHtml(JSON.stringify(data, null, 2))}</pre>
            <p class="form-hint" style="margin-top: 1rem;">Total de agendamentos: ${data.agendamentos?.length || 0} | Feedbacks: ${data.feedbacks?.length || 0}</p>
          `;
        }
        openModal('lgpd-result-modal');
      } catch (e) {
        console.error('[admin] Erro ao exportar:', e);
        showError('Erro ao exportar dados');
      }
    });
  }

  if (lgpdDeleteForm) {
    lgpdDeleteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('lgpd-email-delete').value;

      if (!confirm(`Tem certeza que deseja excluir TODOS os dados do e-mail ${email}? Esta ação é IRREVERSÍVEL.`)) return;

      try {
        const response = await fetchWithAuth(`/admin/lgpd/apagar/${encodeURIComponent(email)}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.mensagem || 'Erro ao excluir dados');

        const body = document.getElementById('lgpd-result-body');
        if (body) {
          body.innerHTML = `
            <p class="flash flash-success">Dados excluídos com sucesso!</p>
            <p>Agendamentos removidos: ${data.agendamentos_removidos}</p>
            <p>Feedbacks removidos: ${data.feedbacks_removidos}</p>
          `;
        }
        openModal('lgpd-result-modal');
        lgpdDeleteForm.reset();
      } catch (e) {
        console.error('[admin] Erro ao excluir:', e);
        showError('Erro ao excluir dados');
      }
    });
  }

document.querySelectorAll('#config-email-form, #config-ga4-form, #config-studio-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const entradas = [...new FormData(form).entries()]
        .filter(([key]) => key !== '_csrf')
        .filter(([key, value]) => !(key === 'email_smtp_senha' && !value));

      try {
        await salvarConfiguracoes(entradas);
        showSuccess('Configurações salvas com sucesso');
      } catch (e) {
        console.error('[admin] Erro ao salvar configurações:', e);
        showError(e.message || 'Erro ao salvar configurações');
      }
    });
  });
});