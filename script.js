document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. Theme Toggle Logic
    // ==========================================
    const themeToggleBtn = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    themeToggleBtn.addEventListener('click', () => {
        let theme = document.documentElement.getAttribute('data-theme');
        let newTheme = theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // ==========================================
    // 2. Scroll Progress Bar & Navbar Scroll Effect
    // ==========================================
    const progressBar = document.getElementById('progressBar');
    const headerNav = document.getElementById('headerNav');
    
    window.addEventListener('scroll', () => {
        // Progress Bar
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
        progressBar.style.width = scrolled + '%';
        
        // Navbar visual style
        if (window.scrollY > 20) {
            headerNav.classList.add('scrolled');
        } else {
            headerNav.classList.remove('scrolled');
        }
    });

    // ==========================================
    // 3. Maintenance Responsibility Calculator
    // ==========================================
    const nextBtn = document.getElementById('nextBtn');
    const quizContainer = document.getElementById('quizContainer');
    const resultContainer = document.getElementById('quizResultContainer');
    let selectedOrigin = null;

    // Manejador de selección de opciones
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Limpiar selección previa
            document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
            
            // Seleccionar actual
            btn.classList.add('selected');
            selectedOrigin = btn.dataset.value; // 'structural' o 'misuse'

            // Habilitar botón de resultado
            nextBtn.disabled = false;
            nextBtn.style.opacity = '1';
        });
    });

    // Calcular resultado
    nextBtn.addEventListener('click', () => {
        quizContainer.style.display = 'none';
        
        let title, desc, badgeClass;

        if (selectedOrigin === 'structural') {
            title = 'Lo paga el Propietario 🏢';
            badgeClass = 'low'; // Verde (positivo para el inquilino)
            desc = 'Al ser una falla estructural o desgaste por antigüedad (como humedad o tuberías viejas), <strong>la ley obliga al arrendador a cubrir el 100% de la reparación</strong> para mantener la vivienda habitable. No asumas este costo.';
        } else {
            title = 'Lo pagas Tú 🛠️';
            badgeClass = 'high'; // Rojo (responsabilidad del inquilino)
            desc = 'Dado que es un daño originado por mal uso o descuido (como tirar restos por el caño o romper un vidrio), <strong>la reparación es tu responsabilidad</strong> como inquilino.';
        }

        resultContainer.innerHTML = `
            <div class="result-badge ${badgeClass}">${title}</div>
            <p class="result-explanation">${desc}</p>
            <button id="restartQuizBtn" class="btn-nav btn-nav-outline" style="margin-top: 10px;">Volver a consultar</button>
        `;

        document.getElementById('restartQuizBtn').addEventListener('click', () => {
            selectedOrigin = null;
            document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
            nextBtn.disabled = true;
            nextBtn.style.opacity = '0.5';
            resultContainer.innerHTML = '';
            quizContainer.style.display = 'block';
        });
    });

    // ==========================================
    // 4. AI Contract Auditor Simulator Logic (Tenant Rights)
    // ==========================================
    const loadExampleBtn = document.getElementById('loadExampleBtn');
    const auditBtn = document.getElementById('auditBtn');
    const sandbox = document.getElementById('contractSandbox');
    const scanOverlay = document.getElementById('scanOverlay');
    const tooltipPanel = document.getElementById('tooltipPanel');
    
    // Nuevo texto de contrato enfocado en Derechos del Inquilino
    const sampleContractText = `CONTRATO DE ARRENDAMIENTO DE VIVIENDA

... SÉPTIMA: El arrendatario asume la responsabilidad total por cualquier tipo de reparación en la propiedad, ya sea estructural o de tuberías, sin importar la antigüedad de las mismas o si la falla proviene de vicios ocultos de construcción.

OCTAVA: El propietario se reserva el derecho de incrementar el valor del alquiler mensual en un 30% en cualquier momento durante el primer año del contrato, notificando al inquilino con apenas 5 días de anticipación por mensaje de WhatsApp...`;

    loadExampleBtn.addEventListener('click', () => {
        sandbox.textContent = sampleContractText;
        auditBtn.disabled = false;
        auditBtn.style.opacity = '1';
        tooltipPanel.style.display = 'none';
        tooltipPanel.classList.remove('active');
    });

    auditBtn.addEventListener('click', () => {
        // Mostrar animación de escaneo
        scanOverlay.style.display = 'flex';
        
        setTimeout(() => {
            scanOverlay.style.display = 'none';
            
            // Cargar texto auditado con las etiquetas resaltadas
            sandbox.innerHTML = `CONTRATO DE ARRENDAMIENTO DE VIVIENDA

... SÉPTIMA: <span class="highlight-clause" data-clause="reparacion">El arrendatario asume la responsabilidad total por cualquier tipo de reparación en la propiedad, ya sea estructural o de tuberías, sin importar la antigüedad de las mismas...</span>

OCTAVA: <span class="highlight-clause" data-clause="aumento">El propietario se reserva el derecho de incrementar el valor del alquiler mensual en un 30% en cualquier momento durante el primer año del contrato...</span>`;

            setupClauseListeners();

            // Auto-disparar la primera explicación
            const firstClause = sandbox.querySelector('.highlight-clause');
            if (firstClause) firstClause.click();
            
        }, 2000);
    });

    const clauseExplanations = {
        reparacion: {
            type: 'abusive',
            title: '❌ Cláusula Nula: Obligación de reparación estructural',
            desc: 'La ley establece que el propietario debe garantizar la habitabilidad. Obligarte a pagar daños estructurales o por antigüedad de tuberías es abusivo e inválido. Este gasto le corresponde al dueño.'
        },
        aumento: {
            type: 'abusive',
            title: '❌ Cláusula Abusiva: Aumento arbitrario',
            desc: 'No pueden subirte el alquiler de forma sorpresiva y desproporcionada (30%) mientras el contrato inicial esté vigente. Los aumentos deben pactarse al renovar y regirse por la inflación oficial.'
        }
    };

    const setupClauseListeners = () => {
        const clauses = sandbox.querySelectorAll('.highlight-clause');
        
        clauses.forEach(clause => {
            clause.addEventListener('click', () => {
                clauses.forEach(c => {
                    c.style.backgroundColor = 'transparent';
                    c.style.outline = 'none';
                });
                
                clause.style.backgroundColor = 'rgba(245, 158, 11, 0.2)';
                clause.style.outline = '2px solid var(--color-gold)';
                
                const key = clause.dataset.clause;
                const info = clauseExplanations[key];
                
                if (info) {
                    tooltipPanel.style.display = 'block';
                    tooltipPanel.classList.add('active');
                    const isRed = info.type === 'abusive';
                    
                    tooltipPanel.innerHTML = `
                        <h4 style="color: ${isRed ? 'var(--color-accent)' : 'var(--color-gold)'}; margin-bottom: 8px; font-size: 1rem;">
                            ${info.title}
                        </h4>
                        <p style="margin-bottom: 0; font-size: 0.9rem;">${info.desc}</p>
                    `;
                    
                    if (window.innerWidth <= 1024) {
                        tooltipPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }
                }
            });
        });
    };
});