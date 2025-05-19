import {
  Autocomplete,
  Button,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  OutlinedInput,
  TextField,
} from "@mui/material";
import axios from "axios";
import { useEffect, useState } from "react";

export default function ModalDialog({
  action,
  data = {},
  open,
  handleClose,
  handleSummit,
}) {
  const livro = action === "editar" ? data[0] || {} : {};

  const [autores, setAutores] = useState([]);
  const [assuntos, setAssuntos] = useState([]);
  const [autorSelecionado, setAutorSelecionado] = useState(null);
  const [assuntoSelecionado, setAssuntoSelecionado] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const resAutores = await axios.get(
        `${process.env.REACT_APP_BACKEND_BIBLIOTECA_URL}autor`
      );
      const resAssuntos = await axios.get(
        `${process.env.REACT_APP_BACKEND_BIBLIOTECA_URL}assunto`
      );

      setAutores(resAutores.data.data);
      setAssuntos(resAssuntos.data.data);
    };

    if (open) fetchData();
  }, [open]);

  useEffect(() => {
    if (action === "editar" && autores.length > 0 && assuntos.length > 0) {
      console.log("autores aqui: ", autores);
      const autor = autores?.find(
        (opt) => Number(opt.cod_autor) === Number(data[0]?.idAutorAutorLivro)
      );
      const assunto = assuntos.find(
        (opt) =>
          Number(opt.cod_assunto) === Number(data[0]?.idAssuntoAssuntoLivro)
      );
      setAutorSelecionado(autor || null);
      setAssuntoSelecionado(assunto || null);
    } else {
      setAutorSelecionado(null);
      setAssuntoSelecionado(null);
    }
  }, [action, autores, assuntos, data]);

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            component: "form",
            onSubmit: (event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              const formJson = Object.fromEntries(formData.entries());
              formJson.cod_autor = autorSelecionado?.cod_autor ?? null;
              formJson.cod_assunto = assuntoSelecionado?.cod_assunto ?? null;
              handleSummit(formJson);
            },
          },
        }}
      >
        <DialogTitle>Dados do livro</DialogTitle>
        <DialogContent>
          <CardContent>
            <Grid container spacing={3}>
              <Grid>
                <FormControl fullWidth required>
                  <InputLabel>Título</InputLabel>
                  <OutlinedInput
                    label="Título"
                    name="titulo"
                    defaultValue={livro?.titulo || ""}
                  />
                </FormControl>
              </Grid>
              <Grid>
                <FormControl fullWidth required>
                  <InputLabel>Ano publicação</InputLabel>
                  <OutlinedInput
                    label="Ano publicação"
                    name="anoPublicacao"
                    defaultValue={livro?.ano_publicacao || ""}
                  />
                </FormControl>
              </Grid>
              <Grid>
                <FormControl fullWidth required>
                  <InputLabel>Edição</InputLabel>
                  <OutlinedInput
                    label="Edição"
                    name="edicao"
                    defaultValue={livro?.edicao || ""}
                  />
                </FormControl>
              </Grid>
              <Grid>
                <FormControl fullWidth required>
                  <InputLabel>Editora</InputLabel>
                  <OutlinedInput
                    label="Editora"
                    name="editora"
                    defaultValue={livro?.editora || ""}
                  />
                </FormControl>
              </Grid>
              <Autocomplete
                id="autocomplete-autor"
                options={autores}
                getOptionLabel={(option) => option.nome}
                value={autorSelecionado}
                onChange={(event, newValue) => setAutorSelecionado(newValue)}
                renderInput={(params) => (
                  <TextField {...params} variant="standard" label="Autor" />
                )}
                sx={{ m: 1, minWidth: 220 }}
              />
              <Autocomplete
                id="autocomplete-assunto"
                options={assuntos}
                getOptionLabel={(option) => option.descricao}
                value={assuntoSelecionado}
                onChange={(event, newValue) => {
                  setAssuntoSelecionado(newValue);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    label="Assunto do livro"
                  />
                )}
                sx={{ m: 1, minWidth: 220 }}
              />
            </Grid>
          </CardContent>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button type="submit">Enviar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
