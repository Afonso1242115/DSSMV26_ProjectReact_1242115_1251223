# PetCare

Aplicação móvel de gestão de uma clínica veterinária. A equipa pode consultar a ficha de cada animal, guardar a sua fotografia e acompanhar o histórico de consultas num único lugar.

Projeto desenvolvido por **Afonso Maia (1242115)** e **Fernanda Vale (1251223)**, turma **2DB**, para a unidade curricular de **Desenvolvimento de Software e Sistemas Móveis**, LETI, ISEP, 2026/27.

## Funcionalidades

- **Animais** - criar, pesquisar, editar e apagar fichas com os dados do animal e do dono. As fichas com consultas associadas conservam o histórico.
- **Fotografias** - tirar uma fotografia com a câmara ou escolher uma imagem da galeria. É possível pré-visualizar, substituir ou remover a fotografia antes de guardar. A imagem aparece na lista e na ficha do animal.
- **Consultas** - agendar consultas, escolher o animal e o veterinário, registar o diagnóstico e atualizar o estado.
- **Equipa** - iniciar sessão com uma conta autorizada, consultar os veterinários e editar o perfil. Os administradores podem gerir convites e ativações através da função `manage-veterinarian` quando esta estiver publicada.
- **Painel e raças** - consultar os indicadores da clínica, as próximas consultas e o catálogo de raças da Dog CEO API.

## Tecnologias e arquitetura

O frontend usa **React Native, Expo e JavaScript**. Segue o padrão **Flux**. Por exemplo, ao guardar um animal, o formulário chama `actions.saveAnimal`. A ação valida os dados e chama a API. Depois de ler os dados atualizados, o dispatcher entrega-os à store e o ecrã apresenta o novo estado.

O **Supabase** fornece autenticação, API REST, PostgreSQL, sincronização em tempo real e armazenamento privado das fotografias. As políticas de acesso distinguem administradores e veterinários. Cada consulta liga um animal ao veterinário responsável.
