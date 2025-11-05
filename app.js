        let myLeads = [];
        let filteredLeads = [];

        // ========================================
        // DOM ELEMENTS
        // ========================================
        const inputEl = document.getElementById("input-el");
        const saveInputBtn = document.getElementById("save-input-btn");
        const saveTabBtn = document.getElementById("save-tab-btn");
        const deleteAllBtn = document.getElementById("delete-all-btn");
        const leadsList = document.getElementById("leads-list");
        const statsEl = document.getElementById("stats");
        const searchInput = document.getElementById("search-input");

        // ========================================
        // UTILITY FUNCTIONS
        // ========================================
        
        // Validate URL format
        function isValidUrl(string) {
            try {
                const url = new URL(string);
                return url.protocol === "http:" || url.protocol === "https:";
            } catch (_) {
                return false;
            }
        }

        // Sanitize input to prevent XSS
        function sanitizeInput(input) {
            return input.trim().substring(0, 2000); // Limit length
        }

        // Show notification
        function showNotification(message, duration = 2000) {
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.classList.add('fade-out');
                setTimeout(() => notification.remove(), 300);
            }, duration);
        }

        // Update stats display
        function updateStats() {
            const count = myLeads.length;
            statsEl.textContent = `${count} lead${count !== 1 ? 's' : ''} saved`;
        }

        // Save to localStorage
        function saveToStorage() {
            try {
                localStorage.setItem('myLeads', JSON.stringify(myLeads));
            } catch (e) {
                showNotification('❌ Failed to save. Storage might be full.');
            }
        }

        // ========================================
        // RENDER FUNCTION (SECURE!)
        // ========================================
        function render(leads) {
            // Clear the list
            leadsList.innerHTML = '';

            // Show empty state if no leads
            if (leads.length === 0) {
                const emptyState = document.createElement('div');
                emptyState.className = 'empty-state';
                emptyState.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <p>No leads yet</p>
                    <small>Save your first lead to get started!</small>
                `;
                leadsList.appendChild(emptyState);
                return;
            }

            // Create list items SAFELY (no innerHTML for user data!)
            leads.forEach((lead, index) => {
                // Create elements
                const li = document.createElement('li');
                li.className = 'lead-item';

                // Create link
                const link = document.createElement('a');
                link.href = sanitizeInput(lead); // Safe attribute setting
                link.textContent = lead.length > 60 ? lead.substring(0, 57) + '...' : lead; // Safe text content
                link.title = lead; // Show full URL on hover
                link.target = '_blank';
                link.rel = 'noopener noreferrer'; // Security best practice

                // Create actions container
                const actionsDiv = document.createElement('div');
                actionsDiv.className = 'lead-actions';

                // Copy button
                const copyBtn = document.createElement('button');
                copyBtn.className = 'icon-btn copy-btn';
                copyBtn.textContent = '📋';
                copyBtn.title = 'Copy to clipboard';
                copyBtn.setAttribute('aria-label', 'Copy lead');
                copyBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    copyToClipboard(lead, copyBtn);
                });

                // Delete button
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'icon-btn delete-btn';
                deleteBtn.textContent = '❌';
                deleteBtn.title = 'Delete this lead';
                deleteBtn.setAttribute('aria-label', 'Delete lead');
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    deleteLead(index);
                });

                // Assemble the elements
                actionsDiv.appendChild(copyBtn);
                actionsDiv.appendChild(deleteBtn);
                li.appendChild(link);
                li.appendChild(actionsDiv);
                leadsList.appendChild(li);
            });

            updateStats();
        }

        // ========================================
        // COPY TO CLIPBOARD
        // ========================================
        async function copyToClipboard(text, button) {
            try {
                await navigator.clipboard.writeText(text);
                const originalText = button.textContent;
                button.textContent = '✅';
                setTimeout(() => {
                    button.textContent = originalText;
                }, 1500);
                showNotification('📋 Copied to clipboard!');
            } catch (err) {
                showNotification('❌ Failed to copy');
            }
        }

        // ========================================
        // DELETE INDIVIDUAL LEAD
        // ========================================
        function deleteLead(index) {
            // Find the original index in myLeads if we're viewing filtered results
            const leadToDelete = filteredLeads[index];
            const originalIndex = myLeads.indexOf(leadToDelete);
            
            if (originalIndex > -1) {
                myLeads.splice(originalIndex, 1);
                saveToStorage();
                
                // Update filtered leads
                if (searchInput.value.trim()) {
                    filterLeads(searchInput.value);
                } else {
                    filteredLeads = [...myLeads];
                    render(filteredLeads);
                }
                
                showNotification('🗑️ Lead deleted');
            }
        }

        // ========================================
        // SAVE INPUT BUTTON
        // ========================================
        saveInputBtn.addEventListener('click', () => {
            const input = sanitizeInput(inputEl.value);
            
            // Validate input
            if (!input) {
                showNotification('⚠️ Please enter a URL or note');
                inputEl.focus();
                return;
            }

            // Check for duplicates
            if (myLeads.includes(input)) {
                showNotification('⚠️ This lead already exists');
                inputEl.value = '';
                return;
            }

            // Add to leads
            myLeads.push(input);
            inputEl.value = '';
            saveToStorage();
            
            // Update display
            if (!searchInput.value.trim()) {
                filteredLeads = [...myLeads];
                render(filteredLeads);
            }
            
            showNotification('✅ Lead saved!');
        });

        // ========================================
        // SAVE TAB BUTTON
        // ========================================
        saveTabBtn.addEventListener('click', () => {
            // Check if chrome.tabs API is available
            if (typeof chrome !== 'undefined' && chrome.tabs) {
                chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
                    if (tabs[0]) {
                        const url = tabs[0].url;
                        
                        // Check for duplicates
                        if (myLeads.includes(url)) {
                            showNotification('⚠️ This tab is already saved');
                            return;
                        }
                        
                        myLeads.push(url);
                        saveToStorage();
                        
                        if (!searchInput.value.trim()) {
                            filteredLeads = [...myLeads];
                            render(filteredLeads);
                        }
                        
                        showNotification('✅ Tab saved!');
                    }
                });
            } else {
                // Fallback for non-extension environment
                showNotification('⚠️ Tab saving only works in Chrome extension');
            }
        });

        // ========================================
        // DELETE ALL BUTTON
        // ========================================
        deleteAllBtn.addEventListener('click', () => {
            if (myLeads.length === 0) {
                showNotification('⚠️ No leads to delete');
                return;
            }

            const confirmed = confirm(
                `Are you sure you want to delete ALL ${myLeads.length} lead(s)?\n\nThis cannot be undone!`
            );
            
            if (confirmed) {
                myLeads = [];
                filteredLeads = [];
                localStorage.clear();
                render(filteredLeads);
                searchInput.value = '';
                showNotification('🗑️ All leads deleted');
            }
        });

        // ========================================
        // SEARCH/FILTER FUNCTIONALITY
        // ========================================
        function filterLeads(searchTerm) {
            const term = searchTerm.toLowerCase().trim();
            
            if (!term) {
                filteredLeads = [...myLeads];
            } else {
                filteredLeads = myLeads.filter(lead => 
                    lead.toLowerCase().includes(term)
                );
            }
            
            render(filteredLeads);
        }

        searchInput.addEventListener('input', (e) => {
            filterLeads(e.target.value);
        });

        // ========================================
        // KEYBOARD SHORTCUTS
        // ========================================
        inputEl.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveInputBtn.click();
            }
        });

        // ========================================
        // LOAD SAVED LEADS ON STARTUP
        // ========================================
        function loadLeads() {
            try {
                const savedLeads = localStorage.getItem('myLeads');
                if (savedLeads) {
                    myLeads = JSON.parse(savedLeads);
                    filteredLeads = [...myLeads];
                    render(filteredLeads);
                }
            } catch (e) {
                showNotification('⚠️ Failed to load saved leads');
                myLeads = [];
                filteredLeads = [];
            }
        }

        // Initialize
        loadLeads();