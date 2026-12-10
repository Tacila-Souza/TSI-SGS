<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/src/bootstrap.php';

exigir_metodo('POST');

encerrar_sessao();

responder_sucesso(['encerrado' => true], 200, 'Sessão encerrada.');
