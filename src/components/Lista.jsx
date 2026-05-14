import { DataGrid, GridAddIcon, GridDeleteIcon } from "@mui/x-data-grid";
import axios from "axios";
import Button from "@mui/material/Button";
import { useEffect, useState } from "react";
import { ShowToastContainer, notify } from "./ShowToast";
import ModalDialog from "./ModalDialog";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";

function buildValidatedUrl(baseUrl, codLivro) {
  try {
    const url = new URL(baseUrl);
    
    // Validate path parameters
    if (!/^[A-Za-z0-9_-]+$/.test(codLivro)) {
      throw new Error('Invalid parameter');
    }
    
    // Rebuild pathname from fixed literals + validated segments
    url.pathname = url.pathname + codLivro;
    
    return url.href;
  } catch {
    throw new Error('Invalid URL');
  }
}

const livros = await axios.get(
  `${process.env.REACT_APP_BACKEND_BIBLIOTECA_URL}`,
  {
    headers: {
      "Content-Type": "application/json",
    },
  }
);
console.log("livros: ", livros);

const columns = [
  { field: "cod_livro", headerName: "ID", width: 200 },
  {
    field: "ano_publicacao",
    headerName: "Ano de publicação",
    width: 200,
    editable: true,
  },
  {
    field: "titulo",
    headerName: "Título",
    width: 300,
    editable: true,
  },
  {
    field: "editora",
    headerName: "Editora",
    type: "number",
    width: 300,
    editable: true,
  },
  {
    field: "autor",
    headerName: "Autor",
    width: 200,
  },
  {
    field: "assunto",
    headerName: "Assunto",
    width: 200,
  },
  {
    field: "edicao",
    headerName: "Edição",
    width: 200,
  },
];

const rows = livros.data.data.map((livro, key) => ({
  id: `${key}`,
  cod_livro: livro.cod_livro,
  ano_publicacao: livro.ano_publicacao,
  titulo: livro.titulo,
  editora: livro.editora,
  edicao: livro.edicao,
  autor: livro.autor,
  assunto: livro.assunto,
  idAssuntoAssuntoLivro: Number(livro.idAssuntoAssuntoLivro),
  idAutorAutorLivro: Number(livro.idAutorAutorLivro),
}));

function Lista() {
  const [itensSelecionados, setItensSelecionados] = useState([]);
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState("inserir");
  const [handleSubmit, setHandleSubmit] = useState(() => {});
  const [openModalConfirm, setOpenModalConfirm] = useState(false);
  const [livros, setLivros] = useState([]);

  const getLivros = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_BIBLIOTECA_URL}`
      );
      setLivros(
        response.data.data.map((livro, key) => ({
          id: `${key}`,
          cod_livro: livro.cod_livro,
          ano_publicacao: livro.ano_publicacao,
          titulo: livro.titulo,
          editora: livro.editora,
          edicao: livro.edicao,
          autor: livro.autor,
          assunto: livro.assunto,
          idAssuntoAssuntoLivro: Number(livro.idAssuntoAssuntoLivro),
          idAutorAutorLivro: Number(livro.idAutorAutorLivro),
        }))
      );
    } catch (err) {
      notify("Erro ao carregar livros", "error");
      console.error("Erro ao carregar livros", err);
    }
  };

  useEffect(() => {
    getLivros();
  }, []);

  const handleInserir = async (formJson) => {
    try {
      await axios.post(
        `${process.env.REACT_APP_BACKEND_BIBLIOTECA_URL}`,
        formJson
      );
      notify("Livro cadastrado com sucesso!", "success");
      await getLivros();
    } catch (error) {
      notify("Erro ao cadastrar livro!", "error");
      throw error;
    }
    handleClose();
  };

  const handleEditar = async (item) => {
    setOpen(true);
    setAction("editar");
    setHandleSubmit(() => async (formJson) => {
      try {
        await axios.put(
          buildValidatedUrl(process.env.REACT_APP_BACKEND_BIBLIOTECA_URL, item.cod_livro),
          formJson
        );
        notify("Livro atualizado com sucesso!", "success");
        await getLivros();
      } catch (error) {
        notify("Erro ao atualizar informações do livro!", "error");
        throw error;
      }
      handleClose();
    });
  };

  const handleDeletar = async (itens) => {
    try {
      console.log("item del: ", itens);
      const ids = itens.map((item) => Number(item.cod_livro));
      await axios.delete(`${process.env.REACT_APP_BACKEND_BIBLIOTECA_URL}`, {
        data: { ids },
      });
      setOpenModalConfirm(false);
      notify("Dados apagados com sucesso!", "success");
      await getLivros();
    } catch (error) {
      notify("Falha ao deletar registro", "error");
      console.error("Falha ao deltar registro", "error", error);
    }
  };

  const handleClickOpen = () => {
    setAction("inserir");
    setHandleSubmit(() => handleInserir);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const handleRowSelectionChange = (selectionModel) => {
    const selectedIds = Array.from(selectionModel.ids);
    const selectedRows = rows.filter((row) => selectedIds.includes(row.id));
    setItensSelecionados(selectedRows);
  };

  return (
    <>
      <div style={{ width: "80%", margin: "auto", marginTop: "20px" }}>
        <ShowToastContainer />
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "8px",
          }}
        >
          {itensSelecionados.length > 0 && (
            <>
              <Button
                variant="outlined"
                sx={{ color: "#ad2929", marginRight: 2 }}
                startIcon={<GridDeleteIcon />}
                onClick={() => setOpenModalConfirm(true)}
              >
                Delete
              </Button>
              <Button
                variant="outlined"
                sx={{ marginRight: 2 }}
                onClick={() => {
                  console.log("itensSelecionados: ", itensSelecionados);
                  if (itensSelecionados.length > 1)
                    return notify("Favor selecionar apenas 1 item!", "warning");
                  return handleEditar(itensSelecionados[0]);
                }}
                startIcon={<GridDeleteIcon />}
              >
                Editar
              </Button>
            </>
          )}
          <Button
            variant="outlined"
            onClick={handleClickOpen}
            startIcon={<GridAddIcon />}
          >
            Cadastrar livro
          </Button>

          <ModalDialog
            data={itensSelecionados}
            action={action}
            open={open}
            handleClose={handleClose}
            handleSummit={handleSubmit}
          />

          <Dialog
            open={openModalConfirm}
            onClose={() => setOpenModalConfirm(false)}
          >
            <DialogTitle>Confirmação</DialogTitle>
            <DialogContent>
              Tem certeza que deseja excluir este livro?
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenModalConfirm(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => handleDeletar(itensSelecionados)}
                color="error"
              >
                Confirmar
              </Button>
            </DialogActions>
          </Dialog>
        </div>

        <DataGrid
          style={{ height: 500, width: "100%" }}
          rows={livros}
          columns={columns}
          pageSize={5}
          pageSizeOptions={[5, 10, 25]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 5,
              },
            },
          }}
          onRowSelectionModelChange={handleRowSelectionChange}
          disableRowSelectionOnClick
          checkboxSelection
          showToolbar={true}
        />
      </div>
    </>
  );
}

export default Lista;
