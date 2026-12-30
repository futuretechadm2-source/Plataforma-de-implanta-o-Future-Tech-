# Correção 63 — Lista permitida na auditoria do modelo

A leitura de migrations no verificador de modelo só considera tags no padrão `NNNN_nome`, com caracteres controlados, evitando compor caminhos a partir de dados adulterados no journal.
