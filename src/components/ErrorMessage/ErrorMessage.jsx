import css from "./ErrorMessage.module.css";

export default function ErrorMessage() {
  return <p className={css.message}>No images were found :(</p>;
}
