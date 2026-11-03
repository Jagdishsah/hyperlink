/* ==========================================================================
   url.jagdishsah.com.np — search, counts and section highlighting.
   Progressive enhancement only: with JavaScript off, every project stays
   visible and every link still works.
   ========================================================================== */

(function () {
    "use strict";

    var input = document.getElementById("q");
    var status = document.getElementById("status");
    var empty = document.getElementById("empty");
    var emptyTerm = document.getElementById("empty-term");
    var groups = Array.prototype.slice.call(document.querySelectorAll(".group"));
    var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));

    var total = cards.length;

    /* ---------------------------------------------------------------------
       Search
       --------------------------------------------------------------------- */

    function matches(card, term) {
        return card.textContent.toLowerCase().indexOf(term) !== -1;
    }

    function apply(rawTerm) {
        var term = rawTerm.trim().toLowerCase();
        var shown = 0;

        cards.forEach(function (card) {
            var hit = term === "" || matches(card, term);
            card.classList.toggle("is-hidden", !hit);
            if (hit) {
                shown += 1;
            }
        });

        groups.forEach(function (group) {
            var visible = group.querySelectorAll(".card:not(.is-hidden)").length;
            var badge = group.querySelector(".group__count");

            if (badge) {
                badge.textContent = visible;
            }

            group.classList.toggle("is-hidden", visible === 0);
        });

        if (term === "") {
            status.textContent = "Showing all " + total + " projects";
        } else {
            status.textContent = shown + " of " + total + " projects match \u201c" + rawTerm.trim() + "\u201d";
        }

        if (empty) {
            empty.hidden = shown !== 0;
            if (emptyTerm && shown === 0) {
                emptyTerm.textContent = "\u201c" + rawTerm.trim() + "\u201d";
            }
        }
    }

    if (input) {
        input.addEventListener("input", function () {
            apply(input.value);
        });

        input.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                input.value = "";
                apply("");
                input.blur();
            }
        });

        /* "/" jumps to the search box unless you are already typing somewhere. */
        document.addEventListener("keydown", function (event) {
            var tag = document.activeElement ? document.activeElement.tagName : "";
            var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

            if (event.key === "/" && !typing) {
                event.preventDefault();
                input.focus();
                input.select();
            }
        });
    }

    apply("");

    /* ---------------------------------------------------------------------
       Highlight the section you are reading
       --------------------------------------------------------------------- */

    if (!("IntersectionObserver" in window) || navLinks.length === 0) {
        return;
    }

    var linksById = {};
    navLinks.forEach(function (link) {
        linksById[link.getAttribute("href").slice(1)] = link;
    });

    var targets = Object.keys(linksById)
        .map(function (id) {
            return document.getElementById(id);
        })
        .filter(Boolean);

    function setActive(id) {
        navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
    }

    var observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    setActive(entry.target.id);
                }
            });
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );

    targets.forEach(function (target) {
        observer.observe(target);
    });
})();
