"""JudgeGPT 2.0 redirect stub for Streamlit Community Cloud.

JudgeGPT moved from Streamlit (v1.3.3, archived on branch ``v1-streamlit``) to
a Next.js 15 web platform hosted at https://judgegpt.alexloth.com. This minimal
entrypoint keeps https://judgegpt.streamlit.app live as a clean landing card so
existing bookmarks and paper links continue to guide visitors seamlessly.
"""
import streamlit as st

LIVE_URL = "https://judgegpt.alexloth.com"
PROJECT_URL = "https://aloth.github.io/JudgeGPT/"
ARCHIVE_URL = "https://github.com/aloth/JudgeGPT/tree/v1-streamlit"


def render_redirect_page() -> None:
    st.set_page_config(
        page_title="JudgeGPT 2.0",
        page_icon="https://aloth.github.io/JudgeGPT/assets/logo.svg",
        layout="centered",
    )
    with st.container(border=True):
        st.title("JudgeGPT 2.0 is now live!")
        st.markdown(
            "JudgeGPT has migrated to a fast Next.js 15 web platform at "
            f"[{LIVE_URL}]({LIVE_URL}) featuring the Daily News Quiz, instant "
            "ground-truth reveals, a pseudonymous leaderboard, and Creative "
            "Commons open-license compliance."
        )
        st.link_button("Open JudgeGPT 2.0 ->", LIVE_URL, type="primary", use_container_width=True)
        col1, col2 = st.columns(2)
        with col1:
            st.link_button("Project Page & Papers", PROJECT_URL, use_container_width=True)
        with col2:
            st.link_button("Archived v1.3.3 Source", ARCHIVE_URL, use_container_width=True)


if __name__ == "__main__":
    render_redirect_page()
